(function (global) {
  const HTML_EXTENSIONS = [".html", ".htm"];
  const MAX_PREVIEW_INLINE_BYTES = 12 * 1024 * 1024;
  const MAX_STORED_PROJECT_BYTES = 512 * 1024 * 1024;
  const STORAGE_HEADROOM_BYTES = 10 * 1024 * 1024;
  const RESOURCE_ATTRIBUTES = [
    ["img[src]", "src"],
    ["img[srcset]", "srcset"],
    ["source[src]", "src"],
    ["source[srcset]", "srcset"],
    ["video[src]", "src"],
    ["video[poster]", "poster"],
    ["audio[src]", "src"],
    ["track[src]", "src"],
    ["script[src]", "src"],
    ["iframe[src]", "src"],
    ["embed[src]", "src"],
    ["object[data]", "data"],
    ["link[rel~='icon'][href]", "href"]
  ];

  function isHtmlFile(file) {
    return HTML_EXTENSIONS.some((extension) => file.name.toLowerCase().endsWith(extension));
  }

  async function createSingleHtmlProject(file, locale = "zh") {
    await assertProjectCanBeStored([{ size: file.size }], locale);
    const html = await readProjectTextFile(file, "html");
    if (!html.trim()) throw new Error("HTML 文件为空。");
    // Prefer the document's own <title>, like folder imports do: the project
    // name seeds the exported <title> fallback and must not be a filename.
    const title = documentTitleFromHtml(html) || stripHtmlExtension(file.name);
    return createProject({
      locale,
      name: title,
      title,
      url: file.name,
      sourceType: "single-html",
      entryPath: file.name,
      html,
      initialHtml: html,
      fileRecords: [{ path: file.name, blob: file, type: file.type || "text/html", size: file.size, lastModified: file.lastModified }]
    });
  }

  async function listFolderHtmlEntries(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) throw new Error("请选择包含 HTML 文件的项目文件夹。");
    const records = normalizeFileRecords(files);
    const htmlRecords = records.filter((record) => isHtmlFile(record.blob));
    if (!htmlRecords.length) throw new Error("这个文件夹里没有找到 .html 或 .htm 文件。");
    return Promise.all(htmlRecords.map(async (record) => ({
      path: record.path,
      name: record.name,
      title: documentTitleFromHtml(await readProjectTextFile(record.blob, "html")) || stripHtmlExtension(record.name),
      isDefault: record === chooseEntryHtml(htmlRecords)
    })));
  }

  async function createFolderProject(fileList, locale = "zh", entryPath = "") {
    const files = Array.from(fileList || []);
    if (!files.length) throw new Error("请选择包含 HTML 文件的项目文件夹。");
    const records = normalizeFileRecords(files);
    await assertProjectCanBeStored(records, locale);
    const htmlRecords = records.filter((record) => isHtmlFile(record.blob));
    if (!htmlRecords.length) throw new Error("这个文件夹里没有找到 .html 或 .htm 文件。");
    const entry = htmlRecords.find((record) => record.path === entryPath) || chooseEntryHtml(htmlRecords);
    const fileMap = new Map(records.map((record) => [record.path, record]));
    const originalHtml = await readProjectTextFile(entry.blob, "html");
    const importReport = createImportReport(records);
    const html = await rewriteFolderHtml(originalHtml, entry.path, fileMap, importReport);
    const title = documentTitleFromHtml(originalHtml) || stripHtmlExtension(entry.blob.name);
    return createProject({
      locale,
      name: title,
      title,
      url: entry.path,
      sourceType: "folder",
      entryPath: entry.path,
      html,
      initialHtml: originalHtml,
      assetsPolicy: "local-folder",
      fileRecords: records,
      importReport
    });
  }

  async function createProject(payload) {
    return global.HtmlEditorRuntime.createProject({
      ...payload,
      openEditor: false
    });
  }

  function normalizeFileRecords(files) {
    const relativePaths = files.map((file) => file.webkitRelativePath || file.name).filter(Boolean);
    const root = commonRootSegment(relativePaths);
    return files.map((file) => {
      const rawPath = file.webkitRelativePath || file.name;
      const path = normalizePath(root && rawPath.startsWith(`${root}/`) ? rawPath.slice(root.length + 1) : rawPath);
      return {
        path,
        name: file.name,
        type: file.type || guessMimeType(file.name),
        size: file.size,
        lastModified: file.lastModified,
        blob: file
      };
    }).filter((record) => record.path);
  }

  function commonRootSegment(paths) {
    if (!paths.length) return "";
    const firstSegments = paths.map((path) => String(path).split("/")[0]).filter(Boolean);
    if (!firstSegments.length) return "";
    const [first] = firstSegments;
    return firstSegments.every((segment) => segment === first) ? first : "";
  }

  function chooseEntryHtml(htmlRecords) {
    const byPath = new Map(htmlRecords.map((record) => [record.path.toLowerCase(), record]));
    return byPath.get("index.html")
      || byPath.get("index.htm")
      || htmlRecords.find((record) => !record.path.includes("/"))
      || htmlRecords[0];
  }

  async function assertProjectCanBeStored(records, locale = "zh") {
    const totalBytes = records.reduce((total, record) => total + (Number(record.size) || Number(record.blob?.size) || 0), 0);
    if (totalBytes > MAX_STORED_PROJECT_BYTES) {
      throw new Error(storageTooLargeMessage(locale, totalBytes, MAX_STORED_PROJECT_BYTES));
    }
    if (!navigator.storage?.estimate) return;
    let estimate = null;
    try {
      estimate = await navigator.storage.estimate();
    } catch {
      return;
    }
    const quota = Number(estimate?.quota) || 0;
    const usage = Number(estimate?.usage) || 0;
    if (!quota) return;
    const available = Math.max(0, quota - usage - STORAGE_HEADROOM_BYTES);
    if (totalBytes > available) {
      throw new Error(storageQuotaMessage(locale, totalBytes, Math.max(0, quota - usage)));
    }
  }

  function storageTooLargeMessage(locale, totalBytes, limitBytes) {
    return locale === "en"
      ? `This local project is too large to save as a browser draft (${formatBytes(totalBytes)}). Keep projects under ${formatBytes(limitBytes)} or split/export as ZIP.`
      : `这个本地项目过大，无法作为浏览器草稿保存（${formatBytes(totalBytes)}）。请将项目控制在 ${formatBytes(limitBytes)} 以内，或拆分后再导入/导出 ZIP。`;
  }

  function storageQuotaMessage(locale, totalBytes, availableBytes) {
    return locale === "en"
      ? `This browser does not have enough local storage for this project (${formatBytes(totalBytes)} needed, ${formatBytes(availableBytes)} available). Free browser storage or import a smaller project.`
      : `当前浏览器本地存储空间不足，无法保存这个项目（需要 ${formatBytes(totalBytes)}，可用 ${formatBytes(availableBytes)}）。请清理浏览器存储或导入更小的项目。`;
  }

  function formatBytes(bytes) {
    const value = Number(bytes) || 0;
    if (value >= 1024 * 1024 * 1024) return `${(value / 1024 / 1024 / 1024).toFixed(1)} GB`;
    if (value >= 1024 * 1024) return `${(value / 1024 / 1024).toFixed(1)} MB`;
    if (value >= 1024) return `${(value / 1024).toFixed(1)} KB`;
    return `${value} B`;
  }

  function createImportReport(records = []) {
    return {
      rewrittenAssets: 0,
      inlinedStylesheets: 0,
      missingAssets: [],
      skippedLargeAssets: [],
      sourceFileCount: records.length,
      sourceBytes: records.reduce((total, record) => total + (Number(record.size) || Number(record.blob?.size) || 0), 0)
    };
  }

  async function rewriteFolderHtml(html, entryPath, fileMap, report = createImportReport()) {
    const doc = new DOMParser().parseFromString(html || "<!DOCTYPE html><html><body></body></html>", "text/html");
    const basePath = dirname(entryPath);
    await inlineStylesheets(doc, basePath, fileMap, report);
    await rewriteResourceAttributes(doc, basePath, fileMap, report);
    return `<!DOCTYPE html>\n${doc.documentElement.outerHTML}`;
  }

  async function inlineStylesheets(doc, basePath, fileMap, report) {
    const links = Array.from(doc.querySelectorAll("link[rel~='stylesheet'][href]"));
    for (const link of links) {
      const href = link.getAttribute("href");
      const resolved = resolveProjectPath(href, basePath);
      const record = resolved ? fileMap.get(resolved.path) : null;
      if (!record) {
        recordMissingAsset(report, href, resolved?.path || href, "stylesheet");
        continue;
      }
      const css = await readProjectTextFile(record.blob, "css");
      const style = doc.createElement("style");
      // Stored as a project-root path (leading "/") so ZIP export can rebuild
      // a correct relative <link> regardless of where the entry HTML sits;
      // verbatim hrefs like "/css/site.css" would break outside a web server.
      style.setAttribute("data-html-editor-original-href", `/${record.path}`);
      style.textContent = await rewriteCssUrls(css, dirname(record.path), fileMap, report);
      link.replaceWith(style);
      report.inlinedStylesheets += 1;
    }
  }

  async function rewriteResourceAttributes(doc, basePath, fileMap, report) {
    for (const [selector, attribute] of RESOURCE_ATTRIBUTES) {
      const nodes = Array.from(doc.querySelectorAll(selector));
      for (const node of nodes) {
        if (attribute === "srcset") {
          const rewritten = await rewriteSrcset(node.getAttribute(attribute), basePath, fileMap, report);
          if (rewritten) node.setAttribute(attribute, rewritten);
          continue;
        }
        const rewritten = await rewriteUrlValue(node.getAttribute(attribute), basePath, fileMap, report, attribute);
        if (rewritten) node.setAttribute(attribute, rewritten);
      }
    }
    const styleNodes = Array.from(doc.querySelectorAll("[style]"));
    for (const node of styleNodes) {
      node.setAttribute("style", await rewriteCssUrls(node.getAttribute("style"), basePath, fileMap, report));
    }
  }

  async function rewriteSrcset(value, basePath, fileMap, report) {
    // Spec-style parsing keeps data: URLs (which contain commas) whole, so
    // re-importing a previously exported file does not shred its srcset.
    const candidates = global.HtmlEditorShared.parseSrcsetCandidates(value);
    if (!candidates.length) return "";
    for (const candidate of candidates) {
      const rewritten = await rewriteUrlValue(candidate.url, basePath, fileMap, report, "srcset");
      if (rewritten) candidate.url = rewritten;
    }
    return global.HtmlEditorShared.serializeSrcsetCandidates(candidates);
  }

  async function rewriteCssUrls(css, basePath, fileMap, report) {
    const source = String(css || "");
    const matches = Array.from(source.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/gi));
    let rewritten = source;
    for (const match of matches) {
      const value = match[2];
      const nextUrl = await rewriteUrlValue(value, basePath, fileMap, report, "css-url");
      if (!nextUrl) continue;
      rewritten = rewritten.replace(match[0], `url("${nextUrl}")`);
    }
    return rewritten;
  }

  async function rewriteUrlValue(value, basePath, fileMap, report, context = "resource") {
    if (!value || isExternalOrSpecialUrl(value)) return "";
    const resolved = resolveProjectPath(value, basePath);
    if (!resolved) return "";
    if (resolved.outsideRoot) {
      recordMissingAsset(report, value, resolved.path || value, `${context}:outside-root`);
      return "";
    }
    const record = fileMap.get(resolved.path);
    if (!record) {
      recordMissingAsset(report, value, resolved.path, context);
      return "";
    }
    if ((Number(record.size) || record.blob?.size || 0) > MAX_PREVIEW_INLINE_BYTES) {
      recordLargeAsset(report, value, resolved.path, context, Number(record.size) || record.blob.size || 0);
      return "";
    }
    report.rewrittenAssets += 1;
    return fileToDataUrl(record.blob);
  }

  function recordMissingAsset(report, original, path, context) {
    if (!report || report.missingAssets.length >= 100) return;
    const key = `${context}:${path}`;
    if (report.missingAssets.some((item) => `${item.context}:${item.path}` === key)) return;
    report.missingAssets.push({ original, path, context });
  }

  function recordLargeAsset(report, original, path, context, size) {
    if (!report || report.skippedLargeAssets.length >= 100) return;
    const key = `${context}:${path}`;
    if (report.skippedLargeAssets.some((item) => `${item.context}:${item.path}` === key)) return;
    report.skippedLargeAssets.push({ original, path, context, size });
  }

  function resolveProjectPath(value, basePath) {
    const raw = String(value || "").trim();
    if (!raw || raw.startsWith("#") || isExternalOrSpecialUrl(raw)) return null;
    const [pathPart, suffix = ""] = splitUrlSuffix(raw);
    const baseParts = raw.startsWith("/") ? [] : normalizePath(basePath).split("/").filter(Boolean);
    const parts = [...baseParts, ...pathPart.replace(/^\/+/, "").split("/")];
    const normalized = [];
    for (const part of parts) {
      const decoded = safeDecodePathPart(part);
      if (!decoded || decoded === ".") continue;
      if (decoded === "..") {
        if (!normalized.length) return { path: pathPart, suffix, outsideRoot: true };
        normalized.pop();
      } else {
        normalized.push(decoded);
      }
    }
    return { path: normalized.join("/"), suffix };
  }

  function safeDecodePathPart(part) {
    try {
      return decodeURIComponent(part);
    } catch {
      return part;
    }
  }

  function splitUrlSuffix(value) {
    const index = String(value).search(/[?#]/);
    return index === -1 ? [value, ""] : [value.slice(0, index), value.slice(index)];
  }

  function isExternalOrSpecialUrl(value) {
    return /^(?:[a-z][a-z0-9+.-]*:|\/\/|data:|blob:|mailto:|tel:|javascript:)/i.test(String(value || "").trim());
  }

  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.addEventListener("load", () => resolve(String(reader.result || "")));
      reader.addEventListener("error", () => reject(reader.error || new Error("Could not read file.")));
      reader.readAsDataURL(file);
    });
  }

  const TEXT_SNIFF_BYTES = 2048;

  // file.text() always decodes as UTF-8; legacy pages (GBK/Big5/Shift_JIS...)
  // would import as mojibake. Detect the encoding instead, and rewrite charset
  // declarations because everything downstream serializes as UTF-8.
  async function readProjectTextFile(blob, kind = "html") {
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const { text } = decodeProjectTextBytes(bytes, kind);
    return kind === "html" ? rewriteHtmlCharsetDeclarations(text) : text;
  }

  function decodeProjectTextBytes(bytes, kind = "html") {
    const bom = byteOrderMarkEncoding(bytes);
    if (bom) return { text: new TextDecoder(bom).decode(bytes), encoding: bom };
    const declared = normalizeEncodingLabel(declaredEncoding(bytes, kind));
    if (declared && declared !== "utf-8") {
      try {
        return { text: new TextDecoder(declared).decode(bytes), encoding: declared };
      } catch {
        // Fall through to the UTF-8 / gb18030 probes below.
      }
    }
    try {
      return { text: new TextDecoder("utf-8", { fatal: true }).decode(bytes), encoding: "utf-8" };
    } catch {
      // Not valid UTF-8.
    }
    try {
      return { text: new TextDecoder("gb18030").decode(bytes), encoding: "gb18030" };
    } catch {
      return { text: new TextDecoder("utf-8").decode(bytes), encoding: "utf-8" };
    }
  }

  function byteOrderMarkEncoding(bytes) {
    if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) return "utf-8";
    if (bytes[0] === 0xff && bytes[1] === 0xfe) return "utf-16le";
    if (bytes[0] === 0xfe && bytes[1] === 0xff) return "utf-16be";
    return "";
  }

  function declaredEncoding(bytes, kind) {
    let ascii = "";
    const limit = Math.min(bytes.length, TEXT_SNIFF_BYTES);
    for (let index = 0; index < limit; index += 1) ascii += String.fromCharCode(bytes[index]);
    if (kind === "css") return ascii.match(/^@charset\s+"([^"]+)"/i)?.[1] || "";
    return ascii.match(/<meta[^>]*\bcharset\s*=\s*["']?\s*([a-z0-9_.:-]+)/i)?.[1]
      || ascii.match(/<\?xml[^>]*\bencoding\s*=\s*["']([^"']+)["']/i)?.[1]
      || "";
  }

  function normalizeEncodingLabel(label) {
    const value = String(label || "").trim().toLowerCase();
    if (!value) return "";
    try {
      return new TextDecoder(value).encoding;
    } catch {
      return "";
    }
  }

  function rewriteHtmlCharsetDeclarations(html) {
    return String(html || "")
      .replace(/(<meta[^>]*?\bcharset\s*=\s*["']?\s*)([a-z0-9_.:-]+)/gi, (match, prefix) => `${prefix}utf-8`)
      .replace(/(<\?xml[^>]*?\bencoding\s*=\s*["'])([^"']+)/gi, (match, prefix) => `${prefix}utf-8`);
  }

  function documentTitleFromHtml(html) {
    try {
      // document.title only honors the HTML-namespace <title>, so an inline
      // <svg><title> never becomes the project name.
      return new DOMParser().parseFromString(html, "text/html").title.trim();
    } catch {
      return "";
    }
  }

  function stripHtmlExtension(name) {
    return String(name || "html-editor-project").replace(/\.html?$/i, "");
  }

  function dirname(path) {
    const normalized = normalizePath(path);
    const index = normalized.lastIndexOf("/");
    return index === -1 ? "" : normalized.slice(0, index);
  }

  function normalizePath(path) {
    return String(path || "").replace(/\\/g, "/").replace(/^\/+/, "").split("/").filter((part) => part && part !== ".").join("/");
  }

  function guessMimeType(name) {
    const extension = String(name || "").toLowerCase().split(".").pop();
    const types = {
      css: "text/css",
      html: "text/html",
      htm: "text/html",
      js: "text/javascript",
      json: "application/json",
      png: "image/png",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      gif: "image/gif",
      svg: "image/svg+xml",
      webp: "image/webp",
      woff: "font/woff",
      woff2: "font/woff2",
      mp4: "video/mp4",
      webm: "video/webm",
      mp3: "audio/mpeg",
      wav: "audio/wav"
    };
    return types[extension] || "application/octet-stream";
  }

  global.HtmlEditorWebImport = {
    createFolderProject,
    createSingleHtmlProject,
    listFolderHtmlEntries
  };
})(globalThis);
