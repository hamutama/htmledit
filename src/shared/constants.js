(function (global) {
  const shared = global.HtmlEditorShared || {};

  const STORAGE_KEYS = Object.freeze({
    LOCALE: "html-editor:locale",
    PROJECT_INDEX: "html-editor:project-index",
    PROJECT_PREFIX: "html-editor:projects:"
  });

  const PROJECT_STORAGE = Object.freeze({
    DB_NAME: "html-editor-project-store",
    DB_VERSION: 1,
    STORE: "projects"
  });

  const EXPORT_MODES = Object.freeze({
    PROJECT_HTML: "project-html",
    SINGLE_FILE_HTML: "single-file-html",
    CURRENT_FILE: "current-file"
  });

  global.HtmlEditorShared = {
    ...shared,
    STORAGE_KEYS,
    PROJECT_STORAGE,
    EXPORT_MODES
  };
})(globalThis);
