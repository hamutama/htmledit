(function (global) {
  const { MESSAGE_TYPES, normalizeLocale } = global.HtmlEditorShared;
  const service = global.HtmlEditorProjectService;

  async function openEditorForProject(project) {
    const editorUrl = chrome.runtime.getURL(`src/editor/editor.html?projectId=${encodeURIComponent(project.id)}`);
    const tab = await chrome.tabs.create({ url: editorUrl });
    return { tabId: tab.id, editorUrl };
  }

  async function routeMessage(message, sender) {
    void sender;

    if (message.type === MESSAGE_TYPES.LIST_PROJECTS) {
      return { ok: true, projects: await service.listProjects(message.sourceUrl) };
    }

    if (message.type === MESSAGE_TYPES.CREATE_PROJECT) {
      const project = await service.createProject(message);
      if (message.openEditor === false) {
        return { ok: true, project };
      }
      const editor = await openEditorForProject(project);
      return { ok: true, project, tabId: editor.tabId, editorUrl: editor.editorUrl };
    }

    if (message.type === MESSAGE_TYPES.GET_PROJECT) {
      const project = await service.getProject(message.projectId);
      return { ok: Boolean(project), project, error: project ? undefined : "Project not found." };
    }

    if (message.type === MESSAGE_TYPES.UPDATE_PROJECT) {
      const project = await service.getProject(message.projectId);
      if (!project) return { ok: false, error: "Project not found." };
      if (typeof message.expectedUpdatedAt === "string" && project.updatedAt && message.expectedUpdatedAt !== project.updatedAt) {
        return { ok: false, code: "conflict", error: "Project was modified elsewhere.", project };
      }
      if (typeof message.html === "string") project.currentHtml = message.html;
      if (typeof message.name === "string") project.name = message.name.trim() || project.name;
      if (typeof message.sourceUrl === "string") project.sourceUrl = message.sourceUrl;
      if (typeof message.sourceTitle === "string") project.sourceTitle = message.sourceTitle || project.sourceTitle;
      await global.HtmlEditorBackgroundStorage.saveProject(project);
      return { ok: true, project };
    }

    if (message.type === MESSAGE_TYPES.DELETE_PROJECT) {
      const projects = await service.deleteProject(message.projectId);
      return { ok: true, projects };
    }

    if (message.type === MESSAGE_TYPES.DUPLICATE_PROJECT) {
      const locale = normalizeLocale(message.locale);
      const project = await service.duplicateProject(message.projectId, locale);
      return { ok: Boolean(project), project, error: project ? undefined : "Project not found." };
    }

    return { ok: false, error: "Unknown background message." };
  }

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    routeMessage(message, sender)
      .then(sendResponse)
      .catch((error) => sendResponse({ ok: false, error: error.message || String(error) }));
    return true;
  });

  global.HtmlEditorMessageRouter = { routeMessage };
})(globalThis);
