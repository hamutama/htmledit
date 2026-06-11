const { EXPORT_MODES, MESSAGE_TYPES, STORAGE_KEYS, filename, absolutizeDocumentUrls, ensureUtf8CharsetMeta } = window.HtmlEditorShared;
const { state } = window.HtmlEditorPopupState;
const { formatDateTime, t } = window.HtmlEditorPopupI18n.createPopupI18n(state);
const $ = (selector) => document.querySelector(selector);

async function activeTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

async function sendToTab(message) {
  if (!state.tab?.id) throw new Error("No active tab.");
  try {
    return await chrome.tabs.sendMessage(state.tab.id, message);
  } catch (error) {
    // The manifest declares no static content_scripts: this on-demand
    // injection is the ONLY way the live editor reaches a page. The file
    // list below must stay in sync with the live editor's module set.
    await chrome.scripting.executeScript({
      target: { tabId: state.tab.id },
      files: ["src/shared/messages.js", "src/shared/constants.js", "src/shared/url.js", "src/editor/ui-bindings.js", "src/editor/export.js", "src/editor/persistence.js", "src/editor/history.js", "src/editor/selection.js", "src/editor/editor-state.js", "src/editor/live-session.js", "src/editor/standalone-session.js", "src/editor/editor.js", "src/content/page-inset.js", "src/content/live-ui-host.js", "src/content/content-script.js"]
    });
    return chrome.tabs.sendMessage(state.tab.id, message);
  }
}

async function init() {
  const stored = await chrome.storage.local.get(STORAGE_KEYS.LOCALE);
  state.locale = stored[STORAGE_KEYS.LOCALE] || "zh";
  state.tab = await activeTab();
  renderDocumentTitle();
  await loadProjects();
  bindEvents();
  render();
}

function bindEvents() {
  $("#startProject").addEventListener("click", startProject);
  $("#openLastProject").addEventListener("click", openLastProject);
  $("#refreshProjects").addEventListener("click", loadProjects);
  $("#showPageProjects").addEventListener("click", () => setProjectScope("page"));
  $("#showAllProjects").addEventListener("click", () => setProjectScope("all"));
  $("#showPageProjects").addEventListener("keydown", onProjectScopeKeydown);
  $("#showAllProjects").addEventListener("keydown", onProjectScopeKeydown);
  $("#projectSearch").addEventListener("input", (event) => {
    state.projectQuery = event.target.value.trim();
    renderProjects();
  });
  $("#languageToggle").addEventListener("click", toggleLocale);
  $("#cancelDeleteProject").addEventListener("click", closeDeleteProjectDialog);
  $("#closeDeleteProjectDialog").addEventListener("click", closeDeleteProjectDialog);
  $("#confirmDeleteProject").addEventListener("click", confirmDeleteProject);
  $("#deleteProjectDialog").addEventListener("click", (event) => {
    if (event.target.id === "deleteProjectDialog") closeDeleteProjectDialog();
  });
  $("#deleteProjectDialog").addEventListener("keydown", trapDeleteProjectDialogFocus);
  document.addEventListener("click", closeProjectMenusFromOutside);
  document.addEventListener("keydown", closeProjectMenusFromEscape);
  document.addEventListener("keydown", closeDeleteProjectDialogFromEscape);
}

async function toggleLocale() {
  state.locale = state.locale === "zh" ? "en" : "zh";
  await chrome.storage.local.set({ [STORAGE_KEYS.LOCALE]: state.locale });
  render();
}

async function loadProjects() {
  const requestId = ++state.projectsRequestId;
  try {
    const response = await chrome.runtime.sendMessage({
      type: MESSAGE_TYPES.LIST_PROJECTS,
      sourceUrl: state.projectScope === "page" ? state.tab?.url : undefined
    });
    if (requestId !== state.projectsRequestId) return true;
    if (!response?.ok) throw new Error(response?.error || "Could not load projects.");
    const projects = sortProjectsByRecent(response.projects || []);
    let hasAnyProjects = projects.length > 0;
    if (state.projectScope === "page" && !hasAnyProjects) {
      const allProjects = await chrome.runtime.sendMessage({ type: MESSAGE_TYPES.LIST_PROJECTS });
      if (requestId !== state.projectsRequestId) return true;
      if (!allProjects?.ok) throw new Error(allProjects?.error || "Could not load projects.");
      hasAnyProjects = Boolean((allProjects.projects || []).length);
    }
    state.projects = projects;
    state.hasAnyProjects = hasAnyProjects;
    render();
    return true;
  } catch (error) {
    if (requestId !== state.projectsRequestId) return true;
    showLocalizedMessage("projectsLoadFailed");
    render();
    return false;
  }
}

async function setProjectScope(scope) {
  const previousScope = state.projectScope;
  state.projectScope = scope;
  const loaded = await loadProjects();
  if (!loaded) {
    state.projectScope = previousScope;
    render();
  }
}

async function onProjectScopeKeydown(event) {
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
  event.preventDefault();
  const nextScope = event.key === "ArrowLeft" || event.key === "Home" ? "page" : "all";
  if (state.projectScope !== nextScope) await setProjectScope(nextScope);
  const nextTab = nextScope === "page" ? $("#showPageProjects") : $("#showAllProjects");
  nextTab.focus();
}

async function startProject() {
  if (state.startingProject) return;
  state.startingProject = true;
  render();
  showLocalizedMessage("capturing");
  try {
    const response = await sendToTab({ type: MESSAGE_TYPES.START_LIVE_EDITOR, locale: state.locale });
    if (!response.ok) {
      showResponseMessage(response, "captureFailed");
      return;
    }
    showLocalizedMessage("opened");
    window.setTimeout(() => window.close(), 600);
  } catch (error) {
    showLocalizedMessage("captureFailed");
  } finally {
    state.startingProject = false;
    render();
  }
}

async function openLastProject() {
  const project = state.projects[0];
  if (!project) {
    showLocalizedMessage("createFirstProject");
    return;
  }
  await openProject(project.id);
}

async function openProject(projectId) {
  try {
    await chrome.tabs.create({
      url: chrome.runtime.getURL(`src/editor/editor.html?projectId=${encodeURIComponent(projectId)}`)
    });
    showLocalizedMessage("opened");
  } catch (error) {
    showLocalizedMessage("openProjectFailed");
  }
}

async function deleteProject(projectId, returnFocus = null) {
  const project = state.projects.find((item) => item.id === projectId);
  if (!project) return;
  openDeleteProjectDialog(project, returnFocus);
}

function openDeleteProjectDialog(project, returnFocus = null) {
  state.pendingDeleteProjectId = project.id;
  state.deleteDialogReturnFocus = returnFocus || (document.activeElement instanceof HTMLElement ? document.activeElement : $("#projectList"));
  $("#deleteProjectDialogDescription").textContent = t("deleteProjectDialogDesc", project.name);
  $("#deleteProjectDialog").hidden = false;
  $("#confirmDeleteProject").focus();
}

function closeDeleteProjectDialog({ restoreFocus = true } = {}) {
  const returnFocus = state.deleteDialogReturnFocus;
  $("#deleteProjectDialog").hidden = true;
  state.pendingDeleteProjectId = null;
  state.deleteDialogReturnFocus = null;
  if (restoreFocus && returnFocus?.isConnected) returnFocus.focus();
}

async function confirmDeleteProject() {
  if (state.deletingProjectId) return;
  const projectId = state.pendingDeleteProjectId;
  if (!projectId) return;
  state.deletingProjectId = projectId;
  showLocalizedMessage("deletingProject");
  renderDeleteProjectDialog();
  try {
    const response = await chrome.runtime.sendMessage({
      type: MESSAGE_TYPES.DELETE_PROJECT,
      projectId
    });
    if (!response.ok) {
      showResponseMessage(response, "deleteProjectFailed");
      return;
    }
    closeDeleteProjectDialog({ restoreFocus: false });
    await loadProjects();
    $("#projectList").focus();
  } catch (error) {
    showLocalizedMessage("deleteProjectFailed");
  } finally {
    state.deletingProjectId = null;
    renderDeleteProjectDialog();
  }
}

function trapDeleteProjectDialogFocus(event) {
  if (event.key !== "Tab" || $("#deleteProjectDialog").hidden) return;
  trapPopupDialogFocus(event, $("#deleteProjectDialog"));
}

function trapPopupDialogFocus(event, dialog) {
  const focusable = Array.from(dialog.querySelectorAll("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])"))
    .filter((element) => !element.disabled && element.offsetParent !== null);
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function closeDeleteProjectDialogFromEscape(event) {
  if (event.key === "Escape" && !$("#deleteProjectDialog").hidden) {
    event.preventDefault();
    closeDeleteProjectDialog();
  }
}

async function duplicateProject(projectId) {
  if (state.duplicatingProjectId) return;
  state.duplicatingProjectId = projectId;
  showLocalizedMessage("duplicating");
  renderProjects();
  let focusId = null;
  try {
    const response = await chrome.runtime.sendMessage({
      type: MESSAGE_TYPES.DUPLICATE_PROJECT,
      projectId,
      locale: state.locale
    });
    if (!response.ok) {
      showResponseMessage(response, "duplicateProjectFailed");
      return;
    }
    showLocalizedMessage("duplicated");
    await loadProjects();
    focusId = response.project?.id || projectId;
  } catch (error) {
    showLocalizedMessage("duplicateProjectFailed");
  } finally {
    state.duplicatingProjectId = null;
    renderProjects();
    if (focusId) focusProjectMenu(focusId);
  }
}

// The stored draft keeps the page's original relative URLs and charset meta.
// A downloaded copy resolves against file://, so relative references must be
// absolutized against the source page and the charset pinned to the UTF-8
// bytes we actually write.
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

async function exportProject(projectId) {
  if (state.exportingProjectId) return;
  state.exportingProjectId = projectId;
  showLocalizedMessage("exporting");
  renderProjects();
  let url = "";
  try {
    const response = await chrome.runtime.sendMessage({
      type: MESSAGE_TYPES.GET_PROJECT,
      projectId
    });
    if (!response.ok || typeof response.project?.currentHtml !== "string") {
      showResponseMessage(response, "exportProjectFailed");
      return;
    }
    const exportPayload = { mode: EXPORT_MODES.PROJECT_HTML, html: exportableProjectHtml(response.project) };
    const blob = new Blob([exportPayload.html], { type: "text/html;charset=utf-8" });
    url = URL.createObjectURL(blob);
    await chrome.downloads.download({
      url,
      filename: `${filename(response.project.name || "html-editor-project")}.html`,
      saveAs: false
    });
    const downloadUrl = url;
    url = "";
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 5000);
    showLocalizedMessage("exported");
  } catch (error) {
    showLocalizedMessage("exportProjectFailed");
  } finally {
    if (url) URL.revokeObjectURL(url);
    state.exportingProjectId = null;
    renderProjects();
  }
}

function render() {
  document.documentElement.lang = state.locale === "zh" ? "zh-CN" : "en";
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    node.textContent = t(node.dataset.i18n);
  });
  renderDocumentTitle();
  document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
    node.placeholder = t(node.dataset.i18nPlaceholder);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((node) => {
    node.setAttribute("aria-label", t(node.dataset.i18nAria));
  });
  document.querySelectorAll("[data-i18n-title]").forEach((node) => {
    node.title = t(node.dataset.i18nTitle);
  });
  $("#languageToggle").textContent = state.locale === "zh" ? "EN" : "中文";
  $("#languageToggle").disabled = state.startupFailed;
  const hasProjects = state.projects.length > 0;
  const hasAnyProjects = state.hasAnyProjects || hasProjects;
  $(".primary").classList.toggle("resume-mode", hasProjects);
  $("#startProject").classList.toggle("toggle", !hasProjects);
  $("#startProject").classList.toggle("active", !hasProjects);
  $("#startProject").classList.toggle("secondary", hasProjects);
  $("#startProject").disabled = state.startupFailed || state.startingProject;
  $("#startProject").toggleAttribute("data-busy", state.startingProject);
  $("#refreshProjects").disabled = state.startupFailed;
  $("#openLastProject").hidden = !state.projects.length;
  $("#openLastProject").classList.toggle("toggle", hasProjects);
  $("#openLastProject").classList.toggle("active", hasProjects);
  $("#openLastProject").classList.toggle("secondary", !hasProjects);
  $("#openLastProject").disabled = state.startupFailed || state.startingProject || !state.projects.length;
  $("#openLastProject").toggleAttribute("data-busy", state.startingProject);
  $("#startProject span").textContent = t(hasProjects ? "newProjectCopy" : "startEditingCopy");
  const latestProject = state.projects[0];
  const latestProjectLabel = latestProject?.name ? t("continueProject", latestProject.name) : t("openLatest");
  $("#openLastProject").textContent = latestProjectLabel;
  $("#openLastProject").title = latestProjectLabel;
  $("#openLastProject").setAttribute("aria-label", latestProjectLabel);
  const statusPillText = state.startupFailed ? t("launcherUnavailable") : state.startingProject ? t("creating") : state.projects.length ? t("projectCount", state.projects.length) : "";
  $("#statusPill").classList.remove("active");
  $("#statusPill").hidden = !statusPillText;
  $("#statusPill").textContent = statusPillText;
  $("#projectScopeTitle").textContent = state.projectScope === "page" ? t("projectsForPage") : t("allProjectsTitle");
  $("#showPageProjects").classList.toggle("active", state.projectScope === "page");
  $("#showAllProjects").classList.toggle("active", state.projectScope === "all");
  $("#showPageProjects").setAttribute("aria-selected", String(state.projectScope === "page"));
  $("#showAllProjects").setAttribute("aria-selected", String(state.projectScope === "all"));
  $("#showPageProjects").disabled = state.startupFailed;
  $("#showAllProjects").disabled = state.startupFailed;
  $("#showPageProjects").tabIndex = state.startupFailed ? -1 : state.projectScope === "page" ? 0 : -1;
  $("#showAllProjects").tabIndex = state.startupFailed ? -1 : state.projectScope === "all" ? 0 : -1;
  $("#safeEditingDescription").textContent = t(hasProjects ? "safeEditingResumeDesc" : "safeEditingDesc");
  $(".steps").hidden = hasProjects;
  $("#projectLibrary").hidden = !state.startupFailed && !hasAnyProjects;
  $("#projectScopeSwitcher").hidden = !hasAnyProjects;
  $("#projectSearchField").hidden = !hasProjects;
  $("#projectSearch").disabled = state.startupFailed || !hasProjects;
  if (!hasProjects) state.projectQuery = "";
  $("#projectSearch").value = state.projectQuery;
  renderDeleteProjectDialog();
  renderProjects();
  renderMessage();
}

function renderDocumentTitle() {
  const title = state.tab?.title || t("untitledPage");
  $("#documentTitle").textContent = title;
  $("#documentTitle").title = state.tab?.url || title;
}

function renderDeleteProjectDialog() {
  if ($("#deleteProjectDialog").hidden || !state.pendingDeleteProjectId) return;
  const project = state.projects.find((item) => item.id === state.pendingDeleteProjectId);
  if (!project) {
    closeDeleteProjectDialog({ restoreFocus: false });
    return;
  }
  $("#deleteProjectDialogDescription").textContent = t("deleteProjectDialogDesc", project.name);
  $("#confirmDeleteProject").disabled = state.deletingProjectId === state.pendingDeleteProjectId;
  $("#confirmDeleteProject").toggleAttribute("data-busy", state.deletingProjectId === state.pendingDeleteProjectId);
}

function renderProjects() {
  const list = $("#projectList");
  list.innerHTML = "";
  const query = state.projectQuery.toLowerCase();
  const projects = query
    ? state.projects.filter((project) => projectSearchText(project).includes(query))
    : state.projects;
  if (state.startupFailed) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = t("launcherUnavailableHint");
    list.appendChild(empty);
    return;
  }
  if (!projects.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = state.projects.length ? t("emptySearchResults") : state.projectScope === "page" ? t("emptyProjects") : t("emptyAllProjects");
    list.appendChild(empty);
    return;
  }
  projects.forEach((project) => {
    const row = document.createElement("article");
    row.className = "snapshot project-row";
    row.setAttribute("role", "listitem");
    row.dataset.projectId = project.id;
    row.innerHTML = `
      <button class="project-open-row snapshot-title" type="button" data-action="open">
        <strong></strong>
        <em></em>
        <span></span>
      </button>
      <div class="snapshot-actions">
        <details class="project-more">
          <summary aria-expanded="false" aria-haspopup="menu"></summary>
          <div class="project-more-menu" role="menu">
            <button type="button" role="menuitem" data-action="duplicate"></button>
            <button type="button" role="menuitem" data-action="export"></button>
            <button type="button" role="menuitem" data-action="delete" class="delete"></button>
          </div>
        </details>
      </div>
    `;
    row.querySelector("strong").textContent = project.name;
    const source = row.querySelector("em");
    source.textContent = state.projectScope === "all" ? projectSourceLabel(project) : "";
    source.hidden = state.projectScope !== "all" || !source.textContent;
    source.title = project.sourceUrl || project.sourceTitle || "";
    row.querySelector("span").textContent = t("edited", formatDateTime(project.updatedAt));
    row.querySelector("[data-action='open']").setAttribute("aria-label", t("openProject", project.name));
    row.querySelector("[data-action='open']").title = t("openProject", project.name);
    const moreSummary = row.querySelector(".project-more summary");
    moreSummary.textContent = "⋯";
    moreSummary.setAttribute("aria-label", t("moreActions"));
    moreSummary.title = t("moreActions");
    row.querySelector("[data-action='duplicate']").textContent = t("duplicate");
    row.querySelector("[data-action='duplicate']").disabled = state.duplicatingProjectId === project.id;
    row.querySelector("[data-action='duplicate']").toggleAttribute("data-busy", state.duplicatingProjectId === project.id);
    row.querySelector("[data-action='export']").textContent = t("exportProject");
    row.querySelector("[data-action='export']").disabled = state.exportingProjectId === project.id;
    row.querySelector("[data-action='export']").toggleAttribute("data-busy", state.exportingProjectId === project.id);
    row.querySelector("[data-action='delete']").textContent = t("delete");
    row.querySelector("[data-action='open']").addEventListener("click", () => openProject(project.id));
    row.querySelector("[data-action='duplicate']").addEventListener("click", () => duplicateProject(project.id));
    row.querySelector("[data-action='export']").addEventListener("click", () => exportProject(project.id));
    row.querySelector("[data-action='delete']").addEventListener("click", (event) => {
      event.stopPropagation();
      const summary = row.querySelector(".project-more summary");
      closeProjectMenu(row.querySelector(".project-more"));
      deleteProject(project.id, summary);
    });
    row.querySelector(".project-more").addEventListener("toggle", (event) => {
      event.currentTarget.querySelector("summary")?.setAttribute("aria-expanded", String(event.currentTarget.open));
      if (event.currentTarget.open) closeOtherProjectMenus(event.currentTarget);
    });
    row.querySelector(".project-more-menu").addEventListener("click", () => {
      closeProjectMenu(row.querySelector(".project-more"), { restoreFocus: true });
    });
    row.querySelector(".project-more-menu").addEventListener("keydown", onProjectMoreMenuKeydown);
    list.appendChild(row);
  });
}

function closeProjectMenu(menu, { restoreFocus = false } = {}) {
  if (!menu) return;
  menu.open = false;
  menu.querySelector("summary")?.setAttribute("aria-expanded", "false");
  if (restoreFocus) menu.querySelector("summary")?.focus();
}

function focusProjectMenu(projectId) {
  const row = document.querySelector(`[data-project-id="${CSS.escape(projectId)}"]`);
  const summary = row?.querySelector(".project-more summary");
  if (summary) summary.focus();
  else $("#projectList").focus();
}

function closeOtherProjectMenus(activeMenu) {
  document.querySelectorAll(".project-more[open]").forEach((menu) => {
    if (menu !== activeMenu) closeProjectMenu(menu);
  });
}

function closeProjectMenusFromOutside(event) {
  document.querySelectorAll(".project-more[open]").forEach((menu) => {
    if (!menu.contains(event.target)) closeProjectMenu(menu);
  });
}

function closeProjectMenusFromEscape(event) {
  if (event.key !== "Escape") return;
  closeOtherProjectMenus(null);
}

function onProjectMoreMenuKeydown(event) {
  if (!["ArrowDown", "ArrowUp", "Home", "End", "Escape"].includes(event.key)) return;
  event.preventDefault();
  const menu = event.currentTarget.closest(".project-more");
  if (event.key === "Escape") {
    closeProjectMenu(menu, { restoreFocus: true });
    return;
  }
  const items = Array.from(event.currentTarget.querySelectorAll("[role='menuitem']"))
    .filter((item) => !item.disabled && item.offsetParent !== null);
  if (!items.length) return;
  const currentIndex = items.indexOf(document.activeElement);
  const lastIndex = items.length - 1;
  const nextIndex = event.key === "Home"
    ? 0
    : event.key === "End"
      ? lastIndex
      : event.key === "ArrowDown"
        ? (currentIndex + 1) % items.length
        : (currentIndex - 1 + items.length) % items.length;
  items[nextIndex].focus();
}

function projectSearchText(project) {
  return [project.name, project.sourceTitle, project.sourceUrl].filter(Boolean).join(" ").toLowerCase();
}

function projectSourceLabel(project) {
  if (project.sourceUrl) {
    try {
      const host = new URL(project.sourceUrl).hostname.replace(/^www\./, "");
      if (host) return host;
    } catch {
      // Fall back to the page title below.
    }
  }
  return project.sourceTitle || "";
}

function sortProjectsByRecent(projects) {
  return [...projects].sort((left, right) => Date.parse(right.updatedAt || right.createdAt || 0) - Date.parse(left.updatedAt || left.createdAt || 0));
}

function renderMessage() {
  const message = $("#message");
  const text = state.messageKey ? t(state.messageKey, ...state.messageArgs) : state.messageText;
  message.hidden = !text;
  message.textContent = text || "";
}

function showMessage(text) {
  state.messageKey = null;
  state.messageArgs = [];
  state.messageText = text || "";
  renderMessage();
}

function showLocalizedMessage(key, ...args) {
  state.messageKey = key;
  state.messageArgs = args;
  state.messageText = "";
  renderMessage();
}

function showResponseMessage(response, fallbackKey) {
  const error = typeof response?.error === "string" ? response.error.trim() : "";
  if (error) showMessage(error);
  else showLocalizedMessage(fallbackKey);
}

init().catch(() => {
  state.startupFailed = true;
  showLocalizedMessage("popupInitFailed");
  render();
});
