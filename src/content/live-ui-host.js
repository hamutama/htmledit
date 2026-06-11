(function () {
  const UI_ATTR = "data-html-editor-ui";

  async function ensureLiveEditorUi() {
    window.HtmlEditorPageInset?.ensureLiveEditorPageInset();
    const existing = document.querySelector("html-editor-live-ui");
    if (existing?.shadowRoot) return existing.shadowRoot;
    const host = document.createElement("html-editor-live-ui");
    host.setAttribute(UI_ATTR, "true");
    host.setAttribute("contenteditable", "false");
    const shadow = host.attachShadow({ mode: "open" });
    const [html, css] = await Promise.all([
      fetch(chrome.runtime.getURL("src/editor/editor.html")).then((response) => response.text()),
      fetch(chrome.runtime.getURL("src/editor/editor.css")).then((response) => response.text())
    ]);
    const parsed = new DOMParser().parseFromString(html, "text/html");
    const app = parsed.querySelector(".app");
    if (!app) throw new Error("Editor shell is missing.");
    const style = document.createElement("style");
    style.textContent = `${css}
      :host {
        all: initial;
        font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Microsoft YaHei", "Segoe UI", sans-serif;
        inset: 0;
        pointer-events: none;
        position: fixed;
        z-index: 2147483647;
      }

      .app {
        background: transparent;
        pointer-events: none;
      }

      .topbar,
      .formatbar,
      .outline,
      .inspector,
      .statusbar,
      .floating-toolbar,
      .block-toolbar,
      .block-affordance,
      .block-insert-menu,
      .slash-menu,
      .top-more-menu,
      .insert-menu-list,
      .modal-backdrop,
      .toast {
        pointer-events: auto;
      }

      .workspace {
        background: transparent;
        pointer-events: none;
      }

      .canvas-shell {
        opacity: 0;
        pointer-events: none;
      }
    `;
    shadow.append(style, app.cloneNode(true));
    document.body.appendChild(host);
    return shadow;
  }

  function removeLiveEditorUi() {
    document.querySelector("html-editor-live-ui")?.remove();
  }

  window.HtmlEditorLiveUiHost = { ensureLiveEditorUi, removeLiveEditorUi };
})();
