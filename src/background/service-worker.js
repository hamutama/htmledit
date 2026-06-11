importScripts(
  "../shared/messages.js",
  "../shared/constants.js",
  "../shared/project-records.js",
  "../shared/project-store.js",
  "project-service.js",
  "message-router.js"
);

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === "install") {
    chrome.tabs.create({ url: chrome.runtime.getURL("src/welcome/welcome.html") });
  }
});
