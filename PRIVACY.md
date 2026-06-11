# Privacy

htmledit.ai is designed as a static Web app for editing HTML in the browser,
also available as a Chrome extension. The open-source build does not include
accounts, server-side project storage, or upload APIs.

The user-facing policy (Chinese + English) is published at
[htmledit.ai/privacy.html](https://htmledit.ai/privacy.html).

## Open-Source Build

When you run this repository as-is:

- The server only hosts static files such as HTML, CSS, JavaScript, images, and
  samples.
- Imported user HTML files and project folders are read by the browser through
  local file APIs.
- Drafts are stored in the user's browser IndexedDB.
- Exports are generated in the user's browser and downloaded locally.
- The app does not intentionally upload imported project files to the server.

The browser may still request remote resources that are already referenced by a
user's imported HTML, such as remote images, scripts, fonts, iframes, or CSS.
Those requests are made by the user's browser according to the imported document.

## Chrome Extension

The extension (v0.2.0+) keeps all data local, independent from the website:

- Drafts live in the extension's own browser-local storage (IndexedDB +
  `chrome.storage.local`); nothing is transmitted anywhere.
- `activeTab`/`scripting`: the editor is injected into a tab only when the
  user clicks the extension icon and chooses to edit that page.
- `storage`/`unlimitedStorage`: local drafts, including larger folder projects.
- `downloads`: saving exported HTML to the user's downloads folder.
- Optional `<all_urls>` host access is off by default and only requested when
  the user explicitly enables full cross-origin asset embedding for exports;
  it can be revoked in Chrome's extension settings at any time.
- The extension contains no analytics or telemetry.

## Website Analytics

The htmledit.ai site, the editor, and the extension currently contain no
analytics code at all. If analytics is ever introduced, this document and the
published policy will be updated first with its exact scope.

## Browser Storage

Projects are stored in browser-local IndexedDB. Clearing site data, using
private browsing, changing browser profiles, or browser storage pressure may
remove drafts. Users should export important work as HTML or ZIP.

## No Warranty

This privacy document describes the default open-source build. Forks, hosted
deployments, reverse proxies, browser extensions, injected scripts, or modified
versions can change the privacy behavior.
