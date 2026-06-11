(function () {
  const { filename, absolutizeDocumentUrls, ensureUtf8CharsetMeta } = window.HtmlEditorShared;
  const DEMO_PREVIEW_VERSION = "20260611-extension";
  const $ = (selector) => document.querySelector(selector);
  const state = {
    locale: "zh",
    busy: false,
    storageAvailable: true,
    folderImportSupported: false,
    projects: [],
    pendingFolderFiles: null,
    selectedEntryPath: "",
    openNewIntent: new URLSearchParams(window.location.search).get("action") === "open-new",
    openNewFocusDone: false
  };

  async function init() {
    try {
      state.locale = await window.HtmlEditorRuntime.getLocale();
      state.folderImportSupported = supportsFolderInput();
      bindEvents();
      await loadProjects();
      render();
    } catch (error) {
      state.storageAvailable = false;
      state.folderImportSupported = supportsFolderInput();
      bindEvents();
      render();
      setStatus(t("storageUnavailable"));
    }
  }

  function bindEvents() {
    $("#tryDemo").addEventListener("click", tryDemoProject);
    $("#chooseHtml").addEventListener("click", () => $("#htmlFileInput").click());
    $("#chooseFolder").addEventListener("click", () => {
      if (!state.folderImportSupported) {
        setStatus(t("folderUnsupported"));
        return;
      }
      $("#folderInput").click();
    });
    $("#htmlFileInput").addEventListener("change", onHtmlFileSelected);
    $("#folderInput").addEventListener("change", onFolderSelected);
    $("#refreshProjects").addEventListener("click", loadProjects);
    $("#languageToggle").addEventListener("click", toggleLocale);
    $("#closeEntryDialog").addEventListener("click", closeEntryDialog);
    $("#cancelEntrySelection").addEventListener("click", closeEntryDialog);
    $("#confirmEntrySelection").addEventListener("click", confirmEntrySelection);
    $("#entryDialog").addEventListener("click", (event) => {
      if (event.target.id === "entryDialog") closeEntryDialog();
    });
    // Navigating to the editor freezes this page in the bfcache with the
    // "importing" state (busy=true, every button disabled). Pressing Back
    // restores that frozen state verbatim — reset it and refresh the list so
    // the just-created draft shows up.
    window.addEventListener("pageshow", (event) => {
      if (!event.persisted) return;
      state.busy = false;
      state.pendingFolderFiles = null;
      state.selectedEntryPath = "";
      $("#entryDialog").hidden = true;
      setStatus("");
      render();
      if (state.storageAvailable) loadProjects().catch(() => {});
    });
  }

  async function toggleLocale() {
    state.locale = state.locale === "zh" ? "en" : "zh";
    await window.HtmlEditorRuntime.setLocale(state.locale);
    render();
  }

  async function onHtmlFileSelected(event) {
    const file = event.currentTarget.files?.[0] || null;
    event.currentTarget.value = "";
    if (!state.storageAvailable) {
      setStatus(t("storageUnavailable"));
      return;
    }
    if (!file) return;
    if (!/\.html?$/i.test(file.name)) {
      setStatus(t("htmlOnly"));
      return;
    }
    await runImport(async () => window.HtmlEditorWebImport.createSingleHtmlProject(file, state.locale));
  }

  async function onFolderSelected(event) {
    const files = Array.from(event.currentTarget.files || []);
    event.currentTarget.value = "";
    if (!state.storageAvailable) {
      setStatus(t("storageUnavailable"));
      return;
    }
    if (!files.length) return;
    try {
      const entries = await window.HtmlEditorWebImport.listFolderHtmlEntries(files);
      if (entries.length > 1) {
        openEntryDialog(files, entries);
        return;
      }
      await runImport(async () => window.HtmlEditorWebImport.createFolderProject(files, state.locale, entries[0]?.path || ""));
    } catch (error) {
      setStatus(error?.message || t("importFailed"));
    }
  }

  async function runImport(factory) {
    if (!state.storageAvailable) {
      setStatus(t("storageUnavailable"));
      return;
    }
    if (state.busy) return;
    state.busy = true;
    render();
    setStatus(t("importing"));
    try {
      const project = await factory();
      window.location.href = `src/editor/editor.html?projectId=${encodeURIComponent(project.id)}`;
    } catch (error) {
      setStatus(error?.message || t("importFailed"));
      state.busy = false;
      render();
    }
  }

  async function loadProjects() {
    try {
      state.projects = await window.HtmlEditorRuntime.listProjects();
      renderProjects();
    } catch (error) {
      state.storageAvailable = false;
      state.projects = [];
      render();
      setStatus(t("storageUnavailable"));
    }
  }

  function render() {
    document.documentElement.lang = state.locale === "zh" ? "zh-CN" : "en";
    document.querySelectorAll("[data-i18n]").forEach((node) => {
      node.textContent = t(node.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((node) => {
      node.setAttribute("aria-label", t(node.dataset.i18nAria));
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
      node.setAttribute("placeholder", t(node.dataset.i18nPlaceholder));
    });
    $("#languageToggle").textContent = state.locale === "zh" ? "Switch to English" : "切换到中文";
    $("#languageToggle").setAttribute("aria-label", state.locale === "zh" ? "Switch to English" : "切换到中文");
    $("#tryDemo").disabled = state.busy || !state.storageAvailable;
    $("#chooseHtml").disabled = state.busy || !state.storageAvailable;
    $("#chooseFolder").disabled = state.busy || !state.storageAvailable || !state.folderImportSupported;
    $("#chooseFolder").title = state.folderImportSupported ? "" : t("folderUnsupported");
    $("#footerStatus").textContent = footerStatusText();
    updateDemoPreview();
    $("#openNewNotice").hidden = !state.openNewIntent;
    $(".import-panel").classList.toggle("open-new-intent", state.openNewIntent);
    $("#refreshProjects").disabled = state.busy || !state.storageAvailable;
    $("#confirmEntrySelection").disabled = state.busy || !state.selectedEntryPath;
    renderProjects();
    focusOpenNewEntry();
  }

  async function tryDemoProject() {
    const demo = currentDemoPage();
    let html = "";
    try {
      html = await readDemoHtml();
    } catch (error) {
      setStatus(error?.message || t("demoUnavailable"));
      return;
    }
    const file = new File([html], demo.fileName, { type: "text/html" });
    await runImport(async () => window.HtmlEditorWebImport.createSingleHtmlProject(file, state.locale));
  }

  async function readDemoHtml() {
    const demo = currentDemoPage();
    try {
      const response = await fetch(demo.path, { cache: "no-store" });
      if (response.ok) return prepareDemoHtml(await response.text());
    } catch (error) {
      // file:// previews can block fetch; use the loaded iframe source below.
    }
    const previewHtml = readDemoHtmlFromPreview();
    if (previewHtml) return prepareDemoHtml(previewHtml);
    throw new Error(t("demoUnavailable"));
  }

  function readDemoHtmlFromPreview() {
    try {
      const doc = $(".preview-chrome iframe")?.contentDocument;
      if (!doc?.documentElement?.outerHTML) return "";
      const clone = doc.documentElement.cloneNode(true);
      clone.querySelectorAll(".slide").forEach((slide, index) => {
        slide.classList.toggle("active", index === 0);
      });
      clone.querySelector("#progress")?.removeAttribute("style");
      return `<!doctype html>\n${clone.outerHTML}`;
    } catch (error) {
      return "";
    }
  }

  function prepareDemoHtml(html) {
    return html.replace(/\?autoplay=1(?:(?:&amp;|&)v=[^"'\s<>]+)?/g, "");
  }

  function updateDemoPreview() {
    const frame = $(".preview-chrome iframe");
    if (!frame) return;
    const src = `${currentDemoPage().path}?autoplay=1&v=${DEMO_PREVIEW_VERSION}`;
    if (frame.getAttribute("src") !== src) frame.setAttribute("src", src);
  }

  function currentDemoPage() {
    return state.locale === "en"
      ? { path: "samples/htmledit-demo-en.html", fileName: "htmledit-demo-en.html" }
      : { path: "samples/htmledit-demo.html", fileName: "htmledit-demo.html" };
  }

  function focusOpenNewEntry() {
    if (!state.openNewIntent || state.openNewFocusDone || state.busy) return;
    state.openNewFocusDone = true;
    requestAnimationFrame(() => $("#chooseHtml")?.focus());
  }

  function openEntryDialog(files, entries) {
    state.pendingFolderFiles = files;
    state.selectedEntryPath = entries.find((entry) => entry.isDefault)?.path || entries[0]?.path || "";
    const list = $("#entryList");
    list.textContent = "";
    entries.forEach((entry, index) => {
      const id = `entryOption${index}`;
      const label = document.createElement("label");
      label.className = "entry-option";
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "entryPath";
      input.value = entry.path;
      input.checked = entry.path === state.selectedEntryPath;
      input.addEventListener("change", () => {
        state.selectedEntryPath = input.value;
        render();
      });
      input.id = id;
      const text = document.createElement("span");
      const title = document.createElement("strong");
      title.textContent = entry.title || entry.name || entry.path;
      const path = document.createElement("span");
      path.textContent = entry.path;
      text.append(title, path);
      label.append(input, text);
      list.appendChild(label);
    });
    $("#entryDialog").hidden = false;
    render();
  }

  function closeEntryDialog() {
    $("#entryDialog").hidden = true;
    state.pendingFolderFiles = null;
    state.selectedEntryPath = "";
    render();
  }

  async function confirmEntrySelection() {
    const files = state.pendingFolderFiles;
    const entryPath = state.selectedEntryPath;
    if (!files?.length || !entryPath) return;
    $("#entryDialog").hidden = true;
    await runImport(async () => window.HtmlEditorWebImport.createFolderProject(files, state.locale, entryPath));
  }

  function renderProjects() {
    const list = $("#projectList");
    if (!list) return;
    list.textContent = "";
    if (!state.projects.length) {
      const empty = document.createElement("p");
      empty.className = "empty-projects";
      empty.textContent = t("noProjects");
      list.appendChild(empty);
      return;
    }
    state.projects.forEach((project) => {
      const row = document.createElement("article");
      row.className = "project-row";
      row.dataset.projectId = project.id;
      const meta = document.createElement("div");
      meta.className = "project-meta";
      const title = document.createElement("h3");
      title.textContent = project.name || t("untitled");
      const details = document.createElement("p");
      details.textContent = [
        project.sourceType === "folder" ? t("folderProject") : t("singleFileProject"),
        project.entryPath || project.sourceUrl || "",
        project.updatedAt ? formatDate(project.updatedAt) : ""
      ].filter(Boolean).join(" · ");
      meta.append(title, details);

      const actions = document.createElement("div");
      actions.className = "project-actions";
      const open = document.createElement("button");
      open.type = "button";
      open.textContent = t("continue");
      open.addEventListener("click", () => {
        window.location.href = `src/editor/editor.html?projectId=${encodeURIComponent(project.id)}`;
      });
      const download = document.createElement("button");
      download.type = "button";
      download.textContent = t("downloadHtml");
      download.addEventListener("click", () => downloadProjectHtml(project.id));
      const rename = document.createElement("button");
      rename.type = "button";
      rename.textContent = t("rename");
      rename.dataset.action = "rename";
      rename.addEventListener("click", () => renameProject(project));
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = t("delete");
      remove.addEventListener("click", () => deleteProject(project));
      actions.append(open, rename, download, remove);
      row.append(meta, actions);
      list.appendChild(row);
    });
  }

  async function downloadProjectHtml(projectId) {
    const project = await window.HtmlEditorRuntime.getProject(projectId);
    if (typeof project?.currentHtml !== "string") {
      setStatus(t("downloadFailed"));
      return;
    }
    const blob = new Blob([exportableProjectHtml(project)], { type: "text/html;charset=utf-8" });
    window.HtmlEditorRuntime.downloadBlob(blob, `${filename(project.name)}.html`);
  }

  // Drafts keep editor-internal markers and the page's original charset meta;
  // a downloaded standalone copy must not.
  function exportableProjectHtml(project) {
    const html = project.currentHtml;
    try {
      const doc = new DOMParser().parseFromString(html, "text/html");
      if (!doc.documentElement) return html;
      let base = "";
      try {
        const sourceUrl = new URL(project.sourceUrl);
        if (["http:", "https:", "file:"].includes(sourceUrl.protocol)) base = sourceUrl.href;
      } catch {
        // Local imports have no absolute source; leave URLs untouched.
      }
      if (base) absolutizeDocumentUrls(doc.documentElement, base);
      ensureUtf8CharsetMeta(doc.documentElement);
      doc.documentElement.querySelectorAll("[data-html-editor-original-href]").forEach((node) => {
        node.removeAttribute("data-html-editor-original-href");
      });
      return `<!DOCTYPE html>\n${doc.documentElement.outerHTML}`;
    } catch {
      return html;
    }
  }

  async function deleteProject(project) {
    const name = project.name || t("untitled");
    if (!window.confirm(t("deleteConfirm").replace("{name}", name))) return;
    try {
      await window.HtmlEditorRuntime.deleteProject(project.id);
    } catch (error) {
      setStatus(t("deleteFailed"));
      return;
    }
    setStatus(t("projectDeleted"));
    await loadProjects();
  }

  async function renameProject(project) {
    const currentName = project.name || t("untitled");
    const nextName = window.prompt(t("renamePrompt"), currentName);
    if (nextName == null) return;
    const trimmed = nextName.trim();
    if (!trimmed || trimmed === currentName) return;
    try {
      await window.HtmlEditorRuntime.updateProject(project.id, { name: trimmed });
    } catch (error) {
      setStatus(t("renameFailed"));
      return;
    }
    setStatus(t("projectRenamed"));
    await loadProjects();
  }

  function setStatus(message) {
    $("#status").textContent = message;
  }

  function formatDate(value) {
    return new Date(value).toLocaleString(state.locale === "zh" ? "zh-CN" : "en-US");
  }

  function supportsFolderInput() {
    if (window.HTML_EDITOR_FORCE_FOLDER_IMPORT_UNSUPPORTED === true) return false;
    const input = document.createElement("input");
    input.type = "file";
    return "webkitdirectory" in input;
  }

  function footerStatusText() {
    return state.folderImportSupported ? t("footerStatusSupported") : t("footerStatusUnsupported");
  }

  function t(key) {
    const table = I18N[state.locale] || I18N.zh;
    return table[key] || key;
  }

  const I18N = {
    zh: {
      appName: "htmledit",
      tagline: "像编辑文档一样编辑HTML",
      heroLine: "Edit HTML like a living document.",
      heroSubtitle: "为人类设计的 HTML 编辑器。\n不写代码，选中内容，直接修改。",
      tryDemo: "立即试试看",
      demoCtaTitle: "先试一个真实示例",
      demoCtaBody: "不用准备文件，直接进入可编辑示例。",
      chooseHtml: "导入单个 HTML 文件",
      chooseFolder: "导入项目文件夹",
      joinCommunity: "加入用户交流群",
      visitGithub: "访问 GitHub 开源仓库",
      openNewNotice: "请选择新的 HTML 文件或项目文件夹。当前项目仍保留在原标签页。",
      footerStatus: "我们不储存您的文件。文件会留在当前浏览器中。Chrome 或 Edge 体验更完整。",
      footerStatusSupported: "我们不储存您的文件。文件会留在当前浏览器中。Chrome 或 Edge 体验更完整。",
      footerStatusUnsupported: "我们不储存您的文件。文件会留在当前浏览器中。当前浏览器不支持项目文件夹选择，你仍然可以选择单个 HTML 文件编辑。",
      githubLink: "GitHub 开源仓库",
      privacyLink: "隐私政策",
      waytoagiLink: "WaytoAGI 通向AGI之路开源社区",
      footerDisclaimer: "网页实现方式差异很大，htmledit.ai 主要覆盖静态 HTML、AI 生成页面、落地页、文档和演示稿等常见场景。复杂脚本、前端框架、远程数据、Canvas、跨域资源等内容可能无法完整识别、编辑或导出。重要文件请先备份，并在发布前自行预览确认。",
      recentProjects: "最近工作区",
      refresh: "刷新",
      noProjects: "还没有本地草稿。",
      continue: "继续",
      rename: "重命名",
      delete: "删除",
      downloadHtml: "下载 HTML",
      singleFileProject: "单 HTML",
      folderProject: "项目文件夹",
      untitled: "未命名项目",
      importing: "正在导入本地项目...",
      importFailed: "导入失败。",
      demoUnavailable: "无法加载示例 HTML。",
      storageUnavailable: "当前浏览器无法保存草稿。请检查隐私模式或浏览器存储权限，并及时导出文件。",
      htmlOnly: "请选择 .html 或 .htm 文件。",
      downloadFailed: "无法下载项目 HTML。",
      renamePrompt: "输入新的草稿名称",
      projectRenamed: "草稿已重命名。",
      renameFailed: "无法重命名草稿，请稍后重试。",
      projectDeleted: "草稿已删除。",
      deleteConfirm: "确定删除草稿“{name}”吗？草稿是这份编辑成果的唯一副本，删除后无法恢复。",
      deleteFailed: "无法删除草稿，请稍后重试。",
      chooseEntryTitle: "选择入口 HTML",
      chooseEntryDescription: "这个文件夹包含多个 HTML 文件。请选择要编辑的入口页面。",
      cancel: "取消",
      close: "关闭",
      startEditing: "开始编辑",
      folderUnsupported: "当前浏览器不支持项目文件夹选择。你仍然可以选择单个 HTML 文件编辑。"
    },
    en: {
      appName: "htmledit",
      tagline: "Edit HTML like editing a document.",
      heroLine: "像编辑文档一样编辑 HTML",
      heroSubtitle: "An HTML editor designed for humans.\nSelect content and edit it directly, no code required.",
      tryDemo: "Try it now",
      demoCtaTitle: "Try a real sample first",
      demoCtaBody: "Open an editable demo without preparing a file.",
      chooseHtml: "Import one HTML file",
      chooseFolder: "Import project folder",
      joinCommunity: "Join the user community",
      visitGithub: "View on GitHub",
      openNewNotice: "Choose a new HTML file or project folder. Your current project stays open in the original tab.",
      footerStatus: "Files stay in this browser. This browser supports project folder selection; Chrome or Edge gives the best experience.",
      footerStatusSupported: "Files stay in this browser. This browser supports project folder selection; Chrome or Edge gives the best experience.",
      footerStatusUnsupported: "Files stay in this browser. This browser does not support project folder selection, but you can still edit a single HTML file.",
      githubLink: "GitHub repository",
      privacyLink: "Privacy Policy",
      waytoagiLink: "WaytoAGI open-source community",
      footerDisclaimer: "Web pages vary widely. htmledit.ai mainly covers common cases such as static HTML, AI-generated pages, landing pages, documents, and slide-style demos. Complex scripts, frontend frameworks, remote data, canvas content, and cross-origin resources may not be fully recognized, edited, or exported. Back up important files and preview exports before publishing.",
      recentProjects: "Recent workspaces",
      refresh: "Refresh",
      noProjects: "No local drafts yet.",
      continue: "Continue",
      rename: "Rename",
      delete: "Delete",
      downloadHtml: "Download HTML",
      singleFileProject: "Single HTML",
      folderProject: "Project folder",
      untitled: "Untitled project",
      importing: "Importing local project...",
      importFailed: "Import failed.",
      demoUnavailable: "Could not load the demo HTML.",
      storageUnavailable: "This browser cannot save drafts. Check private browsing or storage permissions, and export files promptly.",
      htmlOnly: "Choose a .html or .htm file.",
      downloadFailed: "Could not download project HTML.",
      renamePrompt: "Enter a new draft name",
      projectRenamed: "Draft renamed.",
      renameFailed: "Could not rename the draft. Please try again.",
      projectDeleted: "Draft deleted.",
      deleteConfirm: "Delete the draft \"{name}\"? It is the only copy of these edits and cannot be recovered.",
      deleteFailed: "Could not delete the draft. Please try again.",
      chooseEntryTitle: "Choose entry HTML",
      chooseEntryDescription: "This folder contains multiple HTML files. Choose the entry page to edit.",
      cancel: "Cancel",
      close: "Close",
      startEditing: "Start editing",
      folderUnsupported: "This browser does not support project folder selection. You can still choose a single HTML file."
    }
  };

  init().catch((error) => {
    setStatus(error?.message || "Could not start htmledit.ai.");
  });
})();
