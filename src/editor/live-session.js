(function (global) {
  async function start(context, { locale = null, uiRoot: root = null, uiHost: host = null } = {}) {
    const {
      $,
      applyLocale,
      bindChrome,
      bindLiveCanvas,
      chrome,
      document,
      location,
      positionActiveToolbars,
      renderEditorDocumentTitle,
      renderSourceLabel,
      renderSourceMeta,
      setLocalizedStatus,
      state,
      storageKeys,
      t,
      updateHistoryControls,
      window
    } = context;

    if (state.liveInitialized) {
      const nextRoot = root || window.__htmlEditorLiveUiRoot || document;
      const nextHost = host || window.__htmlEditorLiveUiHost || null;
      if (locale === "en" || locale === "zh") state.locale = locale;
      if (state.liveNavigated) {
        // The page soft-navigated since the previous session ended; restarting
        // the editor begins a fresh draft for the new URL instead of
        // resurrecting the dead session (whose draft belongs to the old page).
        state.liveNavigated = false;
        state.saveConflict = false;
        state.liveSessionEpoch += 1;
        state.project = {
          id: null,
          name: document.title || t("untitledProject"),
          sourceUrl: location.href,
          sourceTitle: document.title || t("untitledPage"),
          currentHtml: ""
        };
        state.currentPageUrl = location.href;
        state.liveInitialHtml = "";
        state.lastSavedHtml = "";
        state.editorMode = "read";
        state.uiRoot = nextRoot;
        state.uiHost = nextHost;
        applyLocale();
        $("#projectName").value = state.project.name;
        renderEditorDocumentTitle();
        renderSourceLabel();
        renderSourceMeta();
        bindChrome();
        bindLiveCanvas(document, { resetSnapshot: true });
        updateHistoryControls();
        setLocalizedStatus("saved", "saved");
        positionActiveToolbars();
        return { ok: true };
      }
      if (state.frameDoc !== document || state.uiRoot !== nextRoot || state.uiHost !== nextHost) {
        state.uiRoot = nextRoot;
        state.uiHost = nextHost;
        bindLiveCanvas(document);
        bindChrome();
      }
      applyLocale();
      positionActiveToolbars();
      return { ok: true };
    }

    const storedLocale = global.HtmlEditorRuntime?.getLocale
      ? await global.HtmlEditorRuntime.getLocale()
      : (await chrome.storage.local.get(storageKeys.LOCALE))[storageKeys.LOCALE] || "zh";
    state.locale = locale === "en" || locale === "zh" ? locale : storedLocale;
    state.liveMode = true;
    state.liveInitialized = true;
    state.liveExited = false;
    state.saveConflict = false;
    state.uiRoot = root || window.__htmlEditorLiveUiRoot || document;
    state.uiHost = host || window.__htmlEditorLiveUiHost || null;
    state.project = {
      id: null,
      name: document.title || t("untitledProject"),
      sourceUrl: location.href,
      sourceTitle: document.title || t("untitledPage"),
      currentHtml: ""
    };
    state.currentPageUrl = location.href;
    state.editorMode = "read";
    applyLocale();
    $("#projectName").value = state.project.name;
    renderEditorDocumentTitle();
    renderSourceLabel();
    renderSourceMeta();
    bindChrome();
    bindLiveCanvas(document, { resetSnapshot: true });
    updateHistoryControls();
    setLocalizedStatus("saved", "saved");
    return { ok: true };
  }

  global.HtmlEditorLiveSession = { start };
})(globalThis);
