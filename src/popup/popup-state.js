(function (global) {
  const state = {
    tab: null,
    projects: [],
    hasAnyProjects: false,
    projectScope: "page",
    projectsRequestId: 0,
    projectQuery: "",
    startingProject: false,
    exportingProjectId: null,
    duplicatingProjectId: null,
    messageKey: null,
    messageArgs: [],
    messageText: "",
    pendingDeleteProjectId: null,
    deletingProjectId: null,
    deleteDialogReturnFocus: null,
    startupFailed: false,
    locale: "zh"
  };

  global.HtmlEditorPopupState = { state };
})(globalThis);
