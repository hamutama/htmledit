(function () {
  const UI_ATTR = "data-html-editor-ui";
  const LIVE_PAGE_INSET_STYLE_ID = "html-editor-live-page-inset";
  const LIVE_PAGE_TOP_INSET = "76px";
  const LIVE_PAGE_TOP_INSET_NARROW = "112px";

  function ensureLiveEditorPageInset() {
    if (document.getElementById(LIVE_PAGE_INSET_STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = LIVE_PAGE_INSET_STYLE_ID;
    style.setAttribute(UI_ATTR, "true");
    style.textContent = `
      html {
        scroll-padding-top: ${LIVE_PAGE_TOP_INSET} !important;
      }

      body {
        padding-top: ${LIVE_PAGE_TOP_INSET} !important;
      }

      @media (max-width: 640px) {
        html {
          scroll-padding-top: ${LIVE_PAGE_TOP_INSET_NARROW} !important;
        }

        body {
          padding-top: ${LIVE_PAGE_TOP_INSET_NARROW} !important;
        }
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  function removeLiveEditorPageInset() {
    document.getElementById(LIVE_PAGE_INSET_STYLE_ID)?.remove();
  }

  window.HtmlEditorPageInset = { ensureLiveEditorPageInset, removeLiveEditorPageInset };
})();
