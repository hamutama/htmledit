(function (global) {
  function createExportPayload(mode, html) {
    return { mode, html: String(html || "") };
  }

  function createHtmlBlob(payload) {
    return new Blob([payload.html], { type: "text/html;charset=utf-8" });
  }

  function shouldInlineAssets(mode, inlineAssets, exportModes) {
    return mode === exportModes.SINGLE_FILE_HTML && Boolean(inlineAssets);
  }

  global.HtmlEditorExport = {
    createExportPayload,
    createHtmlBlob,
    shouldInlineAssets
  };
})(globalThis);
