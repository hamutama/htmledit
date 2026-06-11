(function (global) {
  const shared = global.HtmlEditorShared || {};
  const INDEX_KEY = shared.STORAGE_KEYS?.PROJECT_INDEX || "html-editor:project-index";
  const LOCALE_KEY = shared.STORAGE_KEYS?.LOCALE || "html-editor:locale";
  const normalizeImportReport = shared.normalizeImportReport
    || ((report) => (report && typeof report === "object" ? report : { rewrittenAssets: 0, inlinedStylesheets: 0, missingAssets: [] }));

  // ---------------------------------------------------------------------
  // Context-independent helpers shared by the web runtime and the
  // extension's direct runtime. CRC_TABLE and the other consts here must
  // initialize before the extension branch returns below.
  // ---------------------------------------------------------------------

  function normalizeLocale(locale) {
    return locale === "en" ? "en" : "zh";
  }

  function localizedUntitledPage(locale) {
    return locale === "zh" ? "未命名页面" : "Untitled page";
  }

  function defaultProjectName(title, locale) {
    const baseTitle = title || localizedUntitledPage(locale);
    return locale === "zh" ? `${baseTitle} 草稿` : `${baseTitle} draft`;
  }

  function duplicateProjectName(name, locale) {
    return locale === "zh" ? `${name} 副本` : `${name} copy`;
  }

  function safeUuid() {
    if (global.crypto?.randomUUID) return global.crypto.randomUUID();
    return `project-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function downloadBlob(blob, fileName) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileName;
    anchor.click();
    global.setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  function projectZipFileName(project) {
    const nameForDownload = global.HtmlEditorShared?.suffixedFilename
      || ((value, suffix, extension) => `${(global.HtmlEditorShared?.filename || ((name) => name || "html-editor-project"))(value)}-${suffix}.${extension}`);
    return nameForDownload(project?.name, "edited", "zip");
  }

  // Zip building is identical in both runtimes; only project lookup differs.
  function makeZipExporters(getProjectById) {
    async function createProjectZipBlob(projectId, html) {
      const project = await getProjectById(projectId);
      if (!project) throw new Error("Project not found.");
      const { blob, entries } = await createZipBlob(project, html);
      return {
        project,
        blob,
        report: {
          mode: "zip",
          entryPath: normalizeZipPath(project.entryPath || "index.html"),
          fileCount: entries.length,
          bytes: blob.size,
          sourceType: project.sourceType || "single-html"
        }
      };
    }

    async function exportProjectZip(projectId, html) {
      const { project, blob: zipBlob, report } = await createProjectZipBlob(projectId, html);
      const fileName = projectZipFileName(project);
      downloadBlob(zipBlob, fileName);
      return { ok: true, fileName, report };
    }

    return { createProjectZipBlob, exportProjectZip };
  }

  async function createZipBlob(project, html) {
    const entries = [];
    const entryPath = normalizeZipPath(project.entryPath || "index.html");
    const seen = new Set();
    for (const record of project.fileRecords || []) {
      const path = normalizeZipPath(record.path);
      if (!path || seen.has(path)) continue;
      seen.add(path);
      if (path === entryPath) {
        entries.push({ name: path, bytes: new TextEncoder().encode(html) });
      } else if (record.blob) {
        entries.push({ name: path, bytes: new Uint8Array(await record.blob.arrayBuffer()) });
      }
    }
    if (!seen.has(entryPath)) {
      entries.unshift({ name: entryPath, bytes: new TextEncoder().encode(html) });
    }
    return { blob: buildStoreZip(entries), entries };
  }

  function normalizeZipPath(path) {
    return String(path || "")
      .replace(/\\/g, "/")
      .replace(/^\/+/, "")
      .split("/")
      .filter((part) => part && part !== ".")
      .join("/");
  }

  function buildStoreZip(entries) {
    const encoder = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;
    for (const entry of entries) {
      const nameBytes = encoder.encode(entry.name);
      const data = entry.bytes instanceof Uint8Array ? entry.bytes : new Uint8Array(entry.bytes);
      const crc = crc32(data);
      const localHeader = new Uint8Array(30 + nameBytes.length);
      const localView = new DataView(localHeader.buffer);
      localView.setUint32(0, 0x04034b50, true);
      localView.setUint16(4, 20, true);
      // General-purpose bit 11: file names are UTF-8 (entry names may be non-ASCII).
      localView.setUint16(6, 0x0800, true);
      localView.setUint16(8, 0, true);
      localView.setUint16(10, 0, true);
      localView.setUint16(12, 0, true);
      localView.setUint32(14, crc, true);
      localView.setUint32(18, data.length, true);
      localView.setUint32(22, data.length, true);
      localView.setUint16(26, nameBytes.length, true);
      localHeader.set(nameBytes, 30);
      localParts.push(localHeader, data);

      const centralHeader = new Uint8Array(46 + nameBytes.length);
      const centralView = new DataView(centralHeader.buffer);
      centralView.setUint32(0, 0x02014b50, true);
      centralView.setUint16(4, 20, true);
      centralView.setUint16(6, 20, true);
      centralView.setUint16(8, 0x0800, true);
      centralView.setUint16(10, 0, true);
      centralView.setUint16(12, 0, true);
      centralView.setUint16(14, 0, true);
      centralView.setUint32(16, crc, true);
      centralView.setUint32(20, data.length, true);
      centralView.setUint32(24, data.length, true);
      centralView.setUint16(28, nameBytes.length, true);
      centralView.setUint32(42, offset, true);
      centralHeader.set(nameBytes, 46);
      centralParts.push(centralHeader);
      offset += localHeader.length + data.length;
    }
    const centralSize = centralParts.reduce((total, part) => total + part.length, 0);
    const end = new Uint8Array(22);
    const endView = new DataView(end.buffer);
    endView.setUint32(0, 0x06054b50, true);
    endView.setUint16(8, entries.length, true);
    endView.setUint16(10, entries.length, true);
    endView.setUint32(12, centralSize, true);
    endView.setUint32(16, offset, true);
    return new Blob([...localParts, ...centralParts, end], { type: "application/zip" });
  }

  function crc32(bytes) {
    let crc = -1;
    for (let index = 0; index < bytes.length; index += 1) {
      crc = (crc >>> 8) ^ CRC_TABLE[(crc ^ bytes[index]) & 0xff];
    }
    return (crc ^ -1) >>> 0;
  }

  const CRC_TABLE = (() => {
    const table = new Uint32Array(256);
    for (let index = 0; index < table.length; index += 1) {
      let value = index;
      for (let bit = 0; bit < 8; bit += 1) {
        value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
      }
      table[index] = value >>> 0;
    }
    return table;
  })();

  // ---------------------------------------------------------------------
  // Extension pages (chrome-extension://): talk directly to the same
  // extension-origin stores the service worker uses. Blobs do not survive
  // chrome.runtime.sendMessage, so folder imports need this direct path.
  // ---------------------------------------------------------------------
  if (
    global.location?.protocol === "chrome-extension:"
    && typeof global.chrome !== "undefined"
    && typeof global.chrome.runtime?.sendMessage === "function"
  ) {
    if (global.HtmlEditorBackgroundStorage) {
      installDirectExtensionRuntime();
    } else {
      // The page did not load project-store.js; degrade to message routing.
      global.HtmlEditorRuntime = global.HtmlEditorRuntime || createChromeRuntime(global.chrome, "extension");
    }
    return;
  }

  // ---------------------------------------------------------------------
  // Web app: page-origin IndexedDB runtime.
  // ---------------------------------------------------------------------
  const DB_NAME = shared.PROJECT_STORAGE?.DB_NAME || "html-editor-project-store";
  const DB_VERSION = 2;
  const PROJECT_STORE = shared.PROJECT_STORAGE?.STORE || "projects";
  const KV_STORE = "kv";
  let dbPromise = null;
  let persistentStorageRequested = false;

  function requestPersistentStorage() {
    // Drafts are the only copy of the user's work; ask the browser not to
    // evict this origin's storage (Safari clears unused origins after 7 days).
    if (persistentStorageRequested) return;
    persistentStorageRequested = true;
    try {
      global.navigator?.storage?.persist?.()?.catch?.(() => {});
    } catch {
      // Persistence is best-effort; storage keeps working without it.
    }
  }

  function openDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(PROJECT_STORE)) {
          db.createObjectStore(PROJECT_STORE, { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains(KV_STORE)) {
          db.createObjectStore(KV_STORE, { keyPath: "key" });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Could not open local database."));
    });
    dbPromise.catch(() => {
      dbPromise = null;
    });
    return dbPromise;
  }

  function waitForTransaction(transaction) {
    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error || new Error("Local database transaction failed."));
      transaction.onabort = () => reject(transaction.error || new Error("Local database transaction aborted."));
    });
  }

  async function getKv(key) {
    const db = await openDb();
    const transaction = db.transaction(KV_STORE, "readonly");
    const request = transaction.objectStore(KV_STORE).get(key);
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result?.value);
      request.onerror = () => reject(request.error || new Error("Could not read local value."));
    });
  }

  async function setKv(key, value) {
    const db = await openDb();
    const transaction = db.transaction(KV_STORE, "readwrite");
    transaction.objectStore(KV_STORE).put({ key, value });
    await waitForTransaction(transaction);
  }

  async function removeKv(key) {
    const db = await openDb();
    const transaction = db.transaction(KV_STORE, "readwrite");
    transaction.objectStore(KV_STORE).delete(key);
    await waitForTransaction(transaction);
  }

  async function getProject(projectId) {
    const db = await openDb();
    const transaction = db.transaction(PROJECT_STORE, "readonly");
    const request = transaction.objectStore(PROJECT_STORE).get(projectId);
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error || new Error("Could not read project."));
    });
  }

  async function putProject(project) {
    requestPersistentStorage();
    const db = await openDb();
    const transaction = db.transaction(PROJECT_STORE, "readwrite");
    transaction.objectStore(PROJECT_STORE).put(project);
    await waitForTransaction(transaction);
    await updateProjectIndex(project);
  }

  async function deleteProject(projectId) {
    const db = await openDb();
    const transaction = db.transaction(PROJECT_STORE, "readwrite");
    transaction.objectStore(PROJECT_STORE).delete(projectId);
    await waitForTransaction(transaction);
    const index = await listProjectIndex();
    const nextIndex = index.filter((item) => item.id !== projectId);
    await setKv(INDEX_KEY, nextIndex);
    return nextIndex;
  }

  async function listProjectIndex() {
    const index = await getKv(INDEX_KEY);
    return Array.isArray(index) ? index : [];
  }

  async function updateProjectIndex(project) {
    const index = await listProjectIndex();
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
    // Never cap the index: an entry pushed out of it would orphan the user's
    // only copy of that draft, and projects must only disappear when the user
    // deletes them.
    const nextIndex = [entry, ...index.filter((item) => item.id !== project.id)];
    await setKv(INDEX_KEY, nextIndex);
  }

  async function createProject(message) {
    const now = new Date().toISOString();
    const locale = normalizeLocale(message.locale);
    const html = typeof message.html === "string"
      ? message.html
      : typeof message.initialHtml === "string"
        ? message.initialHtml
        : "";
    const project = {
      id: safeUuid(),
      name: message.name?.trim() || defaultProjectName(message.title, locale),
      sourceUrl: message.url || message.entryPath || "",
      sourceTitle: message.title || localizedUntitledPage(locale),
      sourceType: message.sourceType || "single-html",
      entryPath: message.entryPath || "",
      createdAt: now,
      updatedAt: now,
      initialHtml: typeof message.initialHtml === "string" ? message.initialHtml : html,
      currentHtml: html,
      assetsPolicy: message.assetsPolicy || "local-browser",
      fileRecords: Array.isArray(message.fileRecords) ? message.fileRecords : [],
      importReport: normalizeImportReport(message.importReport),
      editorSettings: {}
    };
    await putProject(project);
    return project;
  }

  async function updateProject(message) {
    const project = await getProject(message.projectId);
    if (!project) return { ok: false, error: "Project not found." };
    if (typeof message.expectedUpdatedAt === "string" && project.updatedAt && message.expectedUpdatedAt !== project.updatedAt) {
      return { ok: false, code: "conflict", error: "Project was modified elsewhere.", project };
    }
    if (typeof message.html === "string") project.currentHtml = message.html;
    if (typeof message.name === "string") project.name = message.name.trim() || project.name;
    if (typeof message.sourceUrl === "string") project.sourceUrl = message.sourceUrl;
    if (typeof message.sourceTitle === "string") project.sourceTitle = message.sourceTitle || project.sourceTitle;
    project.updatedAt = new Date().toISOString();
    await putProject(project);
    return { ok: true, project };
  }

  async function duplicateProject(projectId, locale = "zh") {
    const source = await getProject(projectId);
    if (!source) return null;
    const now = new Date().toISOString();
    const project = {
      ...source,
      id: safeUuid(),
      name: duplicateProjectName(source.name || "Untitled project", normalizeLocale(locale)),
      createdAt: now,
      updatedAt: now
    };
    await putProject(project);
    return project;
  }

  async function sendMessage(message) {
    const types = global.HtmlEditorShared?.MESSAGE_TYPES || {};
    if (message.type === types.LIST_PROJECTS) {
      return { ok: true, projects: await listProjectIndex() };
    }
    if (message.type === types.CREATE_PROJECT) {
      const project = await createProject(message);
      return { ok: true, project, editorUrl: `src/editor/editor.html?projectId=${encodeURIComponent(project.id)}` };
    }
    if (message.type === types.GET_PROJECT) {
      const project = await getProject(message.projectId);
      return { ok: Boolean(project), project, error: project ? undefined : "Project not found." };
    }
    if (message.type === types.UPDATE_PROJECT) {
      return updateProject(message);
    }
    if (message.type === types.DELETE_PROJECT) {
      const projects = await deleteProject(message.projectId);
      return { ok: true, projects };
    }
    if (message.type === types.DUPLICATE_PROJECT) {
      const project = await duplicateProject(message.projectId, message.locale);
      return { ok: Boolean(project), project, error: project ? undefined : "Project not found." };
    }
    return { ok: false, error: "Unknown web runtime message." };
  }

  const webZip = makeZipExporters(getProject);

  function createWebRuntime() {
    return {
      mode: "web",
      async getLocale() {
        return normalizeLocale(await getKv(LOCALE_KEY));
      },
      async setLocale(locale) {
        const normalized = normalizeLocale(locale);
        await setKv(LOCALE_KEY, normalized);
        return normalized;
      },
      async listProjects() {
        return listProjectIndex();
      },
      async getProject(projectId) {
        return getProject(projectId);
      },
      async createProject(input) {
        return createProject(input || {});
      },
      async updateProject(projectId, patch = {}) {
        const response = await updateProject({ ...patch, projectId });
        if (!response.ok) {
          const error = new Error(response.error || "Project update failed.");
          if (response.code) error.code = response.code;
          throw error;
        }
        return response.project;
      },
      async deleteProject(projectId) {
        return deleteProject(projectId);
      },
      async duplicateProject(projectId, locale = "zh") {
        return duplicateProject(projectId, locale);
      },
      downloadBlob,
      async exportProjectZip(projectId, html) {
        return webZip.exportProjectZip(projectId, html);
      },
      async createProjectZipBlob(projectId, html) {
        return webZip.createProjectZipBlob(projectId, html);
      },
      openEditor(projectId) {
        global.location.href = `src/editor/editor.html?projectId=${encodeURIComponent(projectId)}`;
      }
    };
  }

  async function storageGet(keys) {
    const output = {};
    if (keys == null) return output;
    const requested = Array.isArray(keys) ? keys : typeof keys === "string" ? [keys] : Object.keys(keys);
    await Promise.all(requested.map(async (key) => {
      const value = await getKv(key);
      output[key] = value === undefined && keys && typeof keys === "object" && !Array.isArray(keys) ? keys[key] : value;
    }));
    return output;
  }

  async function storageSet(values) {
    await Promise.all(Object.entries(values || {}).map(([key, value]) => setKv(key, value)));
  }

  async function storageRemove(keys) {
    const requested = Array.isArray(keys) ? keys : [keys];
    await Promise.all(requested.filter(Boolean).map(removeKv));
  }

  global.chrome = {
    ...(global.chrome || {}),
    storage: {
      local: {
        get: storageGet,
        set: storageSet,
        remove: storageRemove
      }
    },
    runtime: {
      getURL: (path) => path,
      sendMessage
    }
  };

  global.HtmlEditorRuntime = createWebRuntime();
  global.HtmlEditorWebRuntime = {
    createProjectZipBlob: webZip.createProjectZipBlob,
    downloadBlob,
    exportProjectZip: webZip.exportProjectZip,
    getProject,
    isWebRuntime: true,
    localeKey: LOCALE_KEY,
    projectZipFileName
  };

  // ---------------------------------------------------------------------
  // Extension runtimes (hoisted; only called from the branch above).
  // ---------------------------------------------------------------------

  function installDirectExtensionRuntime() {
    const storage = global.HtmlEditorBackgroundStorage;
    const zip = makeZipExporters((projectId) => storage.getProject(projectId));

    async function listProjects() {
      const result = await chrome.storage.local.get(INDEX_KEY);
      const index = Array.isArray(result[INDEX_KEY]) ? result[INDEX_KEY] : [];
      return [...index].sort((left, right) => Date.parse(right.updatedAt || right.createdAt || 0) - Date.parse(left.updatedAt || left.createdAt || 0));
    }

    async function createProject(input = {}) {
      const now = new Date().toISOString();
      const locale = normalizeLocale(input.locale);
      const html = typeof input.html === "string"
        ? input.html
        : typeof input.initialHtml === "string"
          ? input.initialHtml
          : "";
      const project = {
        id: safeUuid(),
        name: input.name?.trim() || defaultProjectName(input.title, locale),
        sourceUrl: input.url || input.entryPath || "",
        sourceTitle: input.title || localizedUntitledPage(locale),
        sourceType: input.sourceType || "single-html",
        entryPath: input.entryPath || "",
        createdAt: now,
        updatedAt: now,
        initialHtml: typeof input.initialHtml === "string" ? input.initialHtml : html,
        currentHtml: html,
        assetsPolicy: input.assetsPolicy || "local-browser",
        fileRecords: Array.isArray(input.fileRecords) ? input.fileRecords : [],
        importReport: normalizeImportReport(input.importReport),
        editorSettings: {}
      };
      await storage.saveProject(project);
      return project;
    }

    async function updateProject(projectId, patch = {}) {
      const project = await storage.getProject(projectId);
      if (!project) throw new Error("Project not found.");
      if (typeof patch.expectedUpdatedAt === "string" && project.updatedAt && patch.expectedUpdatedAt !== project.updatedAt) {
        const error = new Error("Project was modified elsewhere.");
        error.code = "conflict";
        throw error;
      }
      if (typeof patch.html === "string") project.currentHtml = patch.html;
      if (typeof patch.name === "string") project.name = patch.name.trim() || project.name;
      if (typeof patch.sourceUrl === "string") project.sourceUrl = patch.sourceUrl;
      if (typeof patch.sourceTitle === "string") project.sourceTitle = patch.sourceTitle || project.sourceTitle;
      await storage.saveProject(project);
      return project;
    }

    async function duplicateProject(projectId, locale = "zh") {
      const source = await storage.getProject(projectId);
      if (!source) return null;
      const now = new Date().toISOString();
      const project = {
        ...source,
        id: safeUuid(),
        name: duplicateProjectName(source.name || "Untitled project", normalizeLocale(locale)),
        createdAt: now,
        updatedAt: now
      };
      await storage.saveProject(project);
      return project;
    }

    global.HtmlEditorRuntime = global.HtmlEditorRuntime || {
      mode: "extension",
      async getLocale() {
        const stored = await chrome.storage.local.get(LOCALE_KEY);
        return normalizeLocale(stored?.[LOCALE_KEY]);
      },
      async setLocale(locale) {
        const normalized = normalizeLocale(locale);
        await chrome.storage.local.set({ [LOCALE_KEY]: normalized });
        return normalized;
      },
      listProjects,
      getProject: (projectId) => storage.getProject(projectId),
      createProject,
      updateProject,
      deleteProject: (projectId) => storage.deleteProject(projectId),
      duplicateProject,
      downloadBlob,
      exportProjectZip: zip.exportProjectZip,
      createProjectZipBlob: zip.createProjectZipBlob,
      openEditor(projectId) {
        global.location.href = chrome.runtime.getURL(`src/editor/editor.html?projectId=${encodeURIComponent(projectId)}`);
      }
    };
    global.HtmlEditorWebRuntime = global.HtmlEditorWebRuntime || {
      createProjectZipBlob: zip.createProjectZipBlob,
      downloadBlob,
      exportProjectZip: zip.exportProjectZip,
      getProject: (projectId) => storage.getProject(projectId),
      isWebRuntime: true,
      localeKey: LOCALE_KEY,
      projectZipFileName
    };
  }

  function createChromeRuntime(chromeApi, mode) {
    const messageTypes = global.HtmlEditorShared?.MESSAGE_TYPES || {};
    const storageKeys = global.HtmlEditorShared?.STORAGE_KEYS || {};
    return {
      mode,
      async getLocale() {
        const stored = await chromeApi.storage.local.get(storageKeys.LOCALE);
        return normalizeLocale(stored?.[storageKeys.LOCALE]);
      },
      async setLocale(locale) {
        const normalized = normalizeLocale(locale);
        await chromeApi.storage.local.set({ [storageKeys.LOCALE]: normalized });
        return normalized;
      },
      async listProjects() {
        const response = await chromeApi.runtime.sendMessage({ type: messageTypes.LIST_PROJECTS });
        return response?.ok ? response.projects || [] : [];
      },
      async getProject(projectId) {
        const response = await chromeApi.runtime.sendMessage({ type: messageTypes.GET_PROJECT, projectId });
        return response?.ok ? response.project : null;
      },
      async createProject(input) {
        const response = await chromeApi.runtime.sendMessage({ type: messageTypes.CREATE_PROJECT, ...(input || {}) });
        if (!response?.ok) throw new Error(response?.error || "Project creation failed.");
        return response.project;
      },
      async updateProject(projectId, patch = {}) {
        const response = await chromeApi.runtime.sendMessage({ type: messageTypes.UPDATE_PROJECT, ...patch, projectId });
        if (!response?.ok) {
          const error = new Error(response?.error || "Project update failed.");
          if (response?.code) error.code = response.code;
          throw error;
        }
        return response.project;
      },
      async deleteProject(projectId) {
        const response = await chromeApi.runtime.sendMessage({ type: messageTypes.DELETE_PROJECT, projectId });
        return response?.projects || [];
      },
      async duplicateProject(projectId, locale = "zh") {
        const response = await chromeApi.runtime.sendMessage({ type: messageTypes.DUPLICATE_PROJECT, projectId, locale });
        if (!response?.ok) throw new Error(response?.error || "Project duplication failed.");
        return response.project;
      },
      downloadBlob(blob, fileName) {
        const url = URL.createObjectURL(blob);
        const anchor = global.document.createElement("a");
        anchor.href = url;
        anchor.download = fileName;
        anchor.click();
        global.setTimeout(() => URL.revokeObjectURL(url), 5000);
      },
      openEditor(projectId) {
        global.location.href = chromeApi.runtime.getURL(`src/editor/editor.html?projectId=${encodeURIComponent(projectId)}`);
      }
    };
  }
})(globalThis);
