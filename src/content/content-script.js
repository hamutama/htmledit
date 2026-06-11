(function () {
  if (window.__htmlEditorContentLoaded) return;
  window.__htmlEditorContentLoaded = true;

  const { MESSAGE_TYPES } = window.HtmlEditorShared || {};

  async function startLiveEditor(locale = "zh") {
    const root = await window.HtmlEditorLiveUiHost.ensureLiveEditorUi();
    if (!window.HtmlEditorLiveEditor?.start) {
      throw new Error("Live editor runtime is not available.");
    }
    await window.HtmlEditorLiveEditor.start({
      locale,
      uiRoot: root,
      uiHost: root.host
    });
    return { ok: true };
  }

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    void sender;
    (async () => {
      if (message.type === MESSAGE_TYPES.START_LIVE_EDITOR) {
        sendResponse(await startLiveEditor(message.locale));
        return;
      }
      sendResponse({ ok: false, error: "Unsupported content message." });
    })().catch((error) => {
      sendResponse({ ok: false, error: error.message || String(error) });
    });
    return true;
  });
})();
