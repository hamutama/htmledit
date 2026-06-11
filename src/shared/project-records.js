(function (global) {
  const shared = global.HtmlEditorShared || {};

  function pageKeyFromUrl(url) {
    try {
      const parsed = new URL(url);
      parsed.hash = "";
      // Query strings carry tracking/session params (utm_*, fbclid, ...);
      // keeping them would hide existing drafts for the same page.
      parsed.search = "";
      return parsed.toString();
    } catch {
      return url || "unknown-page";
    }
  }

  function normalizeProjectRecord(project) {
    if (!project || typeof project !== "object") return project;
    project.name = project.name || "Untitled project";
    project.currentHtml = typeof project.currentHtml === "string" ? project.currentHtml : "";
    return project;
  }

  function normalizeLocale(locale) {
    return locale === "en" ? "en" : "zh";
  }

  function normalizeImportReport(report) {
    if (!report || typeof report !== "object") {
      return { rewrittenAssets: 0, inlinedStylesheets: 0, missingAssets: [] };
    }
    return {
      rewrittenAssets: Number(report.rewrittenAssets) || 0,
      inlinedStylesheets: Number(report.inlinedStylesheets) || 0,
      sourceFileCount: Number(report.sourceFileCount) || 0,
      sourceBytes: Number(report.sourceBytes) || 0,
      missingAssets: Array.isArray(report.missingAssets) ? report.missingAssets.slice(0, 100) : [],
      skippedLargeAssets: Array.isArray(report.skippedLargeAssets) ? report.skippedLargeAssets.slice(0, 100) : []
    };
  }

  global.HtmlEditorShared = {
    ...shared,
    normalizeProjectRecord,
    normalizeImportReport,
    normalizeLocale,
    pageKeyFromUrl
  };
})(globalThis);
