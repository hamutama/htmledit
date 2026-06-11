(function (global) {
  async function init(context) {
    const {
      $,
      applyLocale,
      bindChrome,
      loadCanvas,
      renderEditorDocumentTitle,
      renderSourceLabel,
      renderSourceMeta,
      setLocalizedStatus,
      state,
      t,
      updateHistoryControls
    } = context;

    state.locale = await global.HtmlEditorRuntime.getLocale();
    applyLocale();
    if (!state.projectId) throw new Error(t("missingProjectId"));
    const project = await global.HtmlEditorRuntime.getProject(state.projectId);
    if (!project) throw new Error(t("loadProjectFailed"));
    state.project = project;
    state.currentPageUrl = state.project.sourceUrl || "";
    $("#projectName").value = state.project.name;
    renderEditorDocumentTitle();
    renderSourceLabel();
    renderSourceMeta();
    bindChrome();
    await loadCanvas(state.project.currentHtml);
    updateHistoryControls();
    setLocalizedStatus("saved", "saved");
  }

  global.HtmlEditorStandaloneSession = { init };
})(globalThis);
