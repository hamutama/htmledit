(function (global) {
  const shared = global.HtmlEditorShared || {};

  function filename(value, fallback = "html-editor-project") {
    return String(value || "")
      .normalize("NFKC")
      .replace(/[<>:"/\\|?*\u0000-\u001f]+/g, " ")
      .replace(/\s+/g, "-")
      .replace(/^[-.]+|[-.]+$/g, "")
      .slice(0, 80) || fallback;
  }

  function suffixedFilename(value, suffix, extension, fallback = "html-editor-project") {
    const cleanSuffix = filename(suffix, "edited");
    const cleanExtension = String(extension || "html").replace(/^\.+/, "") || "html";
    const suffixPattern = escapeRegExp(cleanSuffix);
    const extensionPattern = escapeRegExp(cleanExtension);
    const base = filename(value, fallback)
      .replace(new RegExp(`(?:-${suffixPattern})?(?:\\.${extensionPattern})$`, "i"), "")
      .replace(/^[-.]+|[-.]+$/g, "") || fallback;
    return `${base}-${cleanSuffix}.${cleanExtension}`;
  }

  function escapeRegExp(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  // Spec-style srcset parsing: a URL is a whitespace-delimited token (so data:
  // URLs containing commas stay whole), a comma only separates candidates when
  // it trails the URL or follows the descriptor.
  function parseSrcsetCandidates(value) {
    const input = String(value || "");
    const candidates = [];
    let index = 0;
    while (index < input.length) {
      while (index < input.length && /[\s,]/.test(input[index])) index += 1;
      if (index >= input.length) break;
      const urlStart = index;
      while (index < input.length && !/\s/.test(input[index])) index += 1;
      let url = input.slice(urlStart, index);
      if (url.endsWith(",")) {
        url = url.replace(/,+$/, "");
        if (url) candidates.push({ url, descriptor: "" });
        continue;
      }
      let parens = 0;
      const descriptorStart = index;
      while (index < input.length) {
        const character = input[index];
        if (character === "(") parens += 1;
        else if (character === ")") parens = Math.max(0, parens - 1);
        else if (character === "," && parens === 0) break;
        index += 1;
      }
      const descriptor = input.slice(descriptorStart, index).trim();
      index += 1;
      if (url) candidates.push({ url, descriptor });
    }
    return candidates;
  }

  function serializeSrcsetCandidates(candidates) {
    return (candidates || [])
      .filter((candidate) => candidate && candidate.url)
      .map((candidate) => (candidate.descriptor ? `${candidate.url} ${candidate.descriptor}` : candidate.url))
      .join(", ");
  }

  function absolutizeUrlValue(value, baseUrl) {
    const raw = String(value ?? "");
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith("#")) return raw;
    if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return raw;
    try {
      return new URL(trimmed, baseUrl).href;
    } catch {
      return raw;
    }
  }

  function absolutizeCssUrls(css, baseUrl) {
    return String(css || "")
      .replace(/url\(\s*(['"]?)(.*?)\1\s*\)/gi, (match, quote, url) => {
        const next = absolutizeUrlValue(url, baseUrl);
        return next === url ? match : `url("${next}")`;
      })
      .replace(/@import\s+(['"])([^'"]+?)\1/gi, (match, quote, url) => {
        const next = absolutizeUrlValue(url, baseUrl);
        return next === url ? match : `@import "${next}"`;
      });
  }

  const ABSOLUTIZE_URL_TARGETS = [
    ["a[href]", "href"],
    ["area[href]", "href"],
    ["link[href]", "href"],
    ["img[src]", "src"],
    ["script[src]", "src"],
    ["iframe[src]", "src"],
    ["embed[src]", "src"],
    ["audio[src]", "src"],
    ["video[src]", "src"],
    ["source[src]", "src"],
    ["track[src]", "src"],
    ["input[src]", "src"],
    ["video[poster]", "poster"],
    ["object[data]", "data"],
    ["form[action]", "action"]
  ];

  // Rewrites every relative URL under root against baseUrl so the serialized
  // document keeps working outside its origin (download, blob: preview).
  // Fragment-only hrefs stay relative on purpose: in-page anchors must keep
  // navigating inside the exported file.
  function absolutizeDocumentUrls(root, baseUrl) {
    if (!root || !baseUrl) return 0;
    let rewritten = 0;
    ABSOLUTIZE_URL_TARGETS.forEach(([selector, attribute]) => {
      root.querySelectorAll(selector).forEach((element) => {
        const value = element.getAttribute(attribute);
        const next = absolutizeUrlValue(value, baseUrl);
        if (next !== value) {
          element.setAttribute(attribute, next);
          rewritten += 1;
        }
      });
    });
    root.querySelectorAll("img[srcset], source[srcset]").forEach((element) => {
      const candidates = parseSrcsetCandidates(element.getAttribute("srcset"));
      if (!candidates.length) return;
      let changed = false;
      candidates.forEach((candidate) => {
        const next = absolutizeUrlValue(candidate.url, baseUrl);
        if (next !== candidate.url) {
          candidate.url = next;
          changed = true;
        }
      });
      if (changed) {
        element.setAttribute("srcset", serializeSrcsetCandidates(candidates));
        rewritten += 1;
      }
    });
    root.querySelectorAll("style").forEach((element) => {
      const next = absolutizeCssUrls(element.textContent, baseUrl);
      if (next !== element.textContent) {
        element.textContent = next;
        rewritten += 1;
      }
    });
    root.querySelectorAll("[style]").forEach((element) => {
      const value = element.getAttribute("style");
      const next = absolutizeCssUrls(value, baseUrl);
      if (next !== value) {
        element.setAttribute("style", next);
        rewritten += 1;
      }
    });
    return rewritten;
  }

  // Exports are always written as UTF-8 bytes; the document must say so too,
  // or pages captured from legacy-encoded sites (GBK/Big5/...) open as mojibake.
  function ensureUtf8CharsetMeta(root) {
    if (!root) return;
    const doc = root.ownerDocument;
    if (!doc) return;
    const charsetMeta = root.querySelector("meta[charset]");
    if (charsetMeta) charsetMeta.setAttribute("charset", "utf-8");
    let hasContentType = false;
    root.querySelectorAll("meta[http-equiv]").forEach((meta) => {
      if (String(meta.getAttribute("http-equiv")).toLowerCase() !== "content-type") return;
      hasContentType = true;
      meta.setAttribute("content", "text/html; charset=utf-8");
    });
    if (charsetMeta || hasContentType) return;
    const head = root.querySelector("head");
    if (!head) return;
    const meta = doc.createElement("meta");
    meta.setAttribute("charset", "utf-8");
    head.prepend(meta);
  }

  global.HtmlEditorShared = {
    ...shared,
    filename,
    suffixedFilename,
    parseSrcsetCandidates,
    serializeSrcsetCandidates,
    absolutizeUrlValue,
    absolutizeCssUrls,
    absolutizeDocumentUrls,
    ensureUtf8CharsetMeta
  };
})(globalThis);
