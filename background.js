const SEARCH_URL = "https://crownmartbd.com/?s=";

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "crownmartbd-search",
    title: "Search Crown Mart BD for “%s”",
    contexts: ["selection"]
  });
});

chrome.contextMenus.onClicked.addListener((info) => {
  if (info.menuItemId !== "crownmartbd-search" || !info.selectionText) return;
  const query = info.selectionText.trim().slice(0, 120);
  if (!query) return;
  chrome.tabs.create({
    url: SEARCH_URL + encodeURIComponent(query) + "&post_type=mobile"
  });
});
