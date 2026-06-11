(function () {
  const { STORAGE_KEYS } = window.HtmlEditorShared || {};
  const LOCALE_KEY = STORAGE_KEYS?.LOCALE || "html-editor:locale";
  let locale = "zh";

  const I18N = {
    zh: {
      documentTitle: "欢迎使用 htmledit.ai",
      title: "欢迎使用 htmledit.ai",
      lede: "像编辑文档一样编辑 HTML——不写代码，点选内容，直接修改。一切都在你的浏览器本地完成。",
      step1Title: "固定扩展图标",
      step1Body: "点击浏览器右上角的拼图图标，把 htmledit.ai 固定到工具栏，随时一键使用。",
      step2Title: "编辑任意网页",
      step2Body: "打开想修改的页面，点击扩展图标，选「开始编辑此页面」——直接在页面上改文字、图片和结构。",
      step3Title: "编辑本地 HTML 文件",
      step3Body: "AI 生成的网页、报告、HTML/PPT，导入后像文档一样编辑，改完导出独立 HTML 文件。",
      openHome: "打开本地工作台",
      openSite: "访问 htmledit.ai",
      privacyNote: "隐私说明：没有账号、没有上传，你的文件和草稿只保存在这台设备的浏览器里。",
      languageToggle: "English"
    },
    en: {
      documentTitle: "Welcome to htmledit.ai",
      title: "Welcome to htmledit.ai",
      lede: "Edit HTML like a document — no code, just click and change. Everything stays local in your browser.",
      step1Title: "Pin the extension",
      step1Body: "Click the puzzle icon in the toolbar and pin htmledit.ai so it is always one click away.",
      step2Title: "Edit any web page",
      step2Body: "Open the page you want to change, click the extension icon, and choose \"Edit this page\" to edit text, images and structure in place.",
      step3Title: "Edit local HTML files",
      step3Body: "Import AI-generated pages, reports or HTML decks, edit them like documents, then export standalone HTML.",
      openHome: "Open the local workspace",
      openSite: "Visit htmledit.ai",
      privacyNote: "Privacy: no accounts, no uploads — your files and drafts stay in this browser on this device.",
      languageToggle: "中文"
    }
  };

  function t(key) {
    return (I18N[locale] || I18N.zh)[key] || key;
  }

  function render() {
    document.documentElement.lang = locale === "zh" ? "zh-CN" : "en";
    document.title = t("documentTitle");
    document.querySelectorAll("[data-i18n]").forEach((node) => {
      node.textContent = t(node.dataset.i18n);
    });
    document.getElementById("languageToggle").textContent = t("languageToggle");
  }

  async function init() {
    try {
      const stored = await chrome.storage.local.get(LOCALE_KEY);
      const value = stored?.[LOCALE_KEY];
      locale = value === "en" || value === "zh"
        ? value
        : String(navigator.language || "").toLowerCase().startsWith("zh") ? "zh" : "en";
    } catch {
      locale = String(navigator.language || "").toLowerCase().startsWith("zh") ? "zh" : "en";
    }
    render();
  }

  document.getElementById("languageToggle").addEventListener("click", async () => {
    locale = locale === "zh" ? "en" : "zh";
    render();
    try {
      await chrome.storage.local.set({ [LOCALE_KEY]: locale });
    } catch {
      // Best-effort persistence; the page already switched.
    }
  });

  init();
})();
