(function (global) {
  function createProjectPersistence({ runtime, chrome, messageTypes }) {
    const projectRuntime = runtime || global.HtmlEditorRuntime || null;

    function updateProject({ projectId, name, html, sourceUrl, sourceTitle, expectedUpdatedAt }) {
      if (projectRuntime?.updateProject) {
        return projectRuntime.updateProject(projectId, { name, html, sourceUrl, sourceTitle, expectedUpdatedAt })
          .then((project) => ({ ok: true, project }))
          .catch((error) => ({
            ok: false,
            code: error?.code,
            error: error?.message || "Project update failed."
          }));
      }
      return chrome.runtime.sendMessage({
        type: messageTypes.UPDATE_PROJECT,
        projectId,
        name,
        html,
        sourceUrl,
        sourceTitle,
        expectedUpdatedAt
      });
    }

    function createProject({ locale, name, url, title, html, initialHtml = null, openEditor = undefined }) {
      if (projectRuntime?.createProject) {
        const payload = { locale, name, url, title, html };
        if (initialHtml !== null) payload.initialHtml = initialHtml;
        if (openEditor !== undefined) payload.openEditor = openEditor;
        return projectRuntime.createProject(payload)
          .then((project) => ({ ok: true, project }))
          .catch((error) => ({ ok: false, error: error?.message || "Project creation failed." }));
      }
      const request = {
        type: messageTypes.CREATE_PROJECT,
        locale,
        name,
        url,
        title,
        html
      };
      if (initialHtml !== null) request.initialHtml = initialHtml;
      if (openEditor !== undefined) request.openEditor = openEditor;
      return chrome.runtime.sendMessage(request);
    }

    return {
      createProject,
      updateProject
    };
  }

  global.HtmlEditorPersistence = { createProjectPersistence };
})(globalThis);
