(function (global) {
  const shared = global.HtmlEditorShared || {};

  const MESSAGE_TYPES = Object.freeze({
    START_LIVE_EDITOR: "html-editor:start-live-editor",
    LIST_PROJECTS: "html-editor:list-projects",
    CREATE_PROJECT: "html-editor:create-project",
    GET_PROJECT: "html-editor:get-project",
    UPDATE_PROJECT: "html-editor:update-project",
    DELETE_PROJECT: "html-editor:delete-project",
    DUPLICATE_PROJECT: "html-editor:duplicate-project"
  });

  global.HtmlEditorShared = {
    ...shared,
    MESSAGE_TYPES
  };
})(globalThis);
