(function (global) {
  const { PROJECT_STORAGE, STORAGE_KEYS, normalizeProjectRecord } = global.HtmlEditorShared;
  let projectDbPromise = null;
  // The project index lives in chrome.storage.local and is updated with a
  // read-modify-write. The promise queue serializes writers within one
  // context; the Web Lock serializes across contexts (extension pages write
  // directly to this store alongside the service worker).
  let indexQueue = Promise.resolve();

  function enqueueIndexUpdate(update) {
    const run = indexQueue.then(() => withIndexLock(update));
    indexQueue = run.catch(() => {});
    return run;
  }

  function withIndexLock(update) {
    if (global.navigator?.locks?.request) {
      return global.navigator.locks.request("html-editor:project-index", update);
    }
    return update();
  }

  function openProjectDb() {
    if (projectDbPromise) return projectDbPromise;
    const promise = new Promise((resolve, reject) => {
      const request = indexedDB.open(PROJECT_STORAGE.DB_NAME, PROJECT_STORAGE.DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(PROJECT_STORAGE.STORE)) {
          db.createObjectStore(PROJECT_STORAGE.STORE, { keyPath: "id" });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Could not open project storage."));
    });
    projectDbPromise = promise;
    promise.catch(() => {
      if (projectDbPromise === promise) projectDbPromise = null;
    });
    return projectDbPromise;
  }

  function waitForTransaction(transaction) {
    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error || new Error("Project storage transaction failed."));
      transaction.onabort = () => reject(transaction.error || new Error("Project storage transaction was aborted."));
    });
  }

  async function readProjectFromIndexedDb(projectId) {
    const db = await openProjectDb();
    const transaction = db.transaction(PROJECT_STORAGE.STORE, "readonly");
    const request = transaction.objectStore(PROJECT_STORAGE.STORE).get(projectId);
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error || new Error("Could not read project."));
    });
  }

  async function writeProjectToIndexedDb(project) {
    const db = await openProjectDb();
    const transaction = db.transaction(PROJECT_STORAGE.STORE, "readwrite");
    transaction.objectStore(PROJECT_STORAGE.STORE).put(project);
    await waitForTransaction(transaction);
  }

  async function deleteProjectFromIndexedDb(projectId) {
    const db = await openProjectDb();
    const transaction = db.transaction(PROJECT_STORAGE.STORE, "readwrite");
    transaction.objectStore(PROJECT_STORAGE.STORE).delete(projectId);
    await waitForTransaction(transaction);
  }

  async function getProject(projectId) {
    const project = await readProjectFromIndexedDb(projectId);
    if (project) return normalizeProjectRecord(project);
    const result = await chrome.storage.local.get(STORAGE_KEYS.PROJECT_PREFIX + projectId);
    const storedProject = result[STORAGE_KEYS.PROJECT_PREFIX + projectId] || null;
    if (storedProject) {
      normalizeProjectRecord(storedProject);
      await writeProjectToIndexedDb(storedProject);
      await chrome.storage.local.remove(STORAGE_KEYS.PROJECT_PREFIX + projectId).catch(() => {});
    }
    return storedProject;
  }

  async function saveProject(project) {
    normalizeProjectRecord(project);
    project.updatedAt = new Date().toISOString();
    await writeProjectToIndexedDb(project);
    await chrome.storage.local.remove(STORAGE_KEYS.PROJECT_PREFIX + project.id).catch(() => {});
    const entry = {
      id: project.id,
      name: project.name,
      sourceUrl: project.sourceUrl,
      sourceTitle: project.sourceTitle,
      sourceType: project.sourceType || "single-html",
      entryPath: project.entryPath || "",
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
      storageBackend: "indexedDB"
    };
    await enqueueIndexUpdate(async () => {
      const result = await chrome.storage.local.get(STORAGE_KEYS.PROJECT_INDEX);
      const index = Array.isArray(result[STORAGE_KEYS.PROJECT_INDEX]) ? result[STORAGE_KEYS.PROJECT_INDEX] : [];
      // Never cap the index: an entry pushed out of it would orphan the user's
      // only copy of that draft, and projects must only disappear when the user
      // deletes them.
      const nextIndex = [entry, ...index.filter((item) => item.id !== project.id)];
      await chrome.storage.local.set({ [STORAGE_KEYS.PROJECT_INDEX]: nextIndex });
    });
  }

  async function deleteProject(projectId) {
    await deleteProjectFromIndexedDb(projectId);
    await chrome.storage.local.remove(STORAGE_KEYS.PROJECT_PREFIX + projectId).catch(() => {});
    return enqueueIndexUpdate(async () => {
      const result = await chrome.storage.local.get(STORAGE_KEYS.PROJECT_INDEX);
      const index = Array.isArray(result[STORAGE_KEYS.PROJECT_INDEX]) ? result[STORAGE_KEYS.PROJECT_INDEX] : [];
      const nextIndex = index.filter((item) => item.id !== projectId);
      await chrome.storage.local.set({ [STORAGE_KEYS.PROJECT_INDEX]: nextIndex });
      return nextIndex;
    });
  }

  global.HtmlEditorBackgroundStorage = {
    deleteProject,
    deleteProjectFromIndexedDb,
    getProject,
    readProjectFromIndexedDb,
    saveProject,
    writeProjectToIndexedDb
  };
})(globalThis);
