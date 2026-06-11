(function (global) {
  const { normalizeLocale, normalizeImportReport, pageKeyFromUrl } = global.HtmlEditorShared;
  const { deleteProject, getProject, saveProject } = global.HtmlEditorBackgroundStorage;

  function localizedUntitledPage(locale) {
    return locale === "zh" ? "未命名页面" : "Untitled page";
  }

  function localizedUntitledProject(locale) {
    return locale === "zh" ? "未命名项目" : "Untitled project";
  }

  function defaultProjectName(title, locale) {
    const baseTitle = title || localizedUntitledPage(locale);
    return locale === "zh" ? `${baseTitle} 草稿` : `${baseTitle} draft`;
  }

  function duplicateProjectName(name, locale) {
    return locale === "zh" ? `${name} 副本` : `${name} copy`;
  }

  async function listProjects(sourceUrl) {
    const { STORAGE_KEYS } = global.HtmlEditorShared;
    const result = await chrome.storage.local.get(STORAGE_KEYS.PROJECT_INDEX);
    const index = Array.isArray(result[STORAGE_KEYS.PROJECT_INDEX]) ? result[STORAGE_KEYS.PROJECT_INDEX] : [];
    const sorted = [...index].sort((left, right) => Date.parse(right.updatedAt || right.createdAt || 0) - Date.parse(left.updatedAt || left.createdAt || 0));
    if (!sourceUrl) return sorted;
    const pageKey = pageKeyFromUrl(sourceUrl);
    return sorted.filter((item) => pageKeyFromUrl(item.sourceUrl) === pageKey);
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
      id: crypto.randomUUID(),
      name: message.name?.trim() || defaultProjectName(message.title, locale),
      sourceUrl: message.url,
      sourceTitle: message.title || localizedUntitledPage(locale),
      sourceType: message.sourceType || "single-html",
      entryPath: message.entryPath || "",
      createdAt: now,
      updatedAt: now,
      initialHtml: typeof message.initialHtml === "string" ? message.initialHtml : html,
      currentHtml: html,
      assetsPolicy: message.assetsPolicy || "linked-assets-with-base",
      fileRecords: Array.isArray(message.fileRecords) ? message.fileRecords : [],
      importReport: normalizeImportReport(message.importReport),
      editorSettings: {}
    };
    await saveProject(project);
    return project;
  }

  async function duplicateProject(projectId, locale = "zh") {
    const source = await getProject(projectId);
    if (!source) return null;
    const now = new Date().toISOString();
    const sourceName = source.name || localizedUntitledProject(locale);
    const project = {
      ...source,
      id: crypto.randomUUID(),
      name: duplicateProjectName(sourceName, locale),
      createdAt: now,
      updatedAt: now
    };
    await saveProject(project);
    return project;
  }

  global.HtmlEditorProjectService = {
    createProject,
    defaultProjectName,
    deleteProject,
    duplicateProject,
    duplicateProjectName,
    getProject,
    listProjects,
    localizedUntitledPage,
    localizedUntitledProject
  };
})(globalThis);
