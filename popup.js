const SEARCH_URL = "https://crownmartbd.com/?s=";
const form = document.getElementById("search-form");
const input = document.getElementById("search-input");
const recentBox = document.getElementById("recent");
const recentList = document.getElementById("recent-list");
const savedList = document.getElementById("saved-list");
const saveNote = document.getElementById("save-note");

function openSearch(query) {
  const q = query.trim().slice(0, 120);
  if (!q) return;
  chrome.storage.local.get({ recentSearches: [] }, (data) => {
    const recent = [q, ...data.recentSearches.filter((item) => item !== q)].slice(0, 5);
    chrome.storage.local.set({ recentSearches: recent });
  });
  chrome.tabs.create({ url: SEARCH_URL + encodeURIComponent(q) + "&post_type=mobile" });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  openSearch(input.value);
});

function renderRecent(recent) {
  recentList.textContent = "";
  recentBox.hidden = recent.length === 0;
  recent.forEach((query) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = query;
    button.addEventListener("click", () => openSearch(query));
    recentList.appendChild(button);
  });
}

function renderSaved(saved) {
  savedList.textContent = "";
  if (saved.length === 0) {
    saveNote.textContent = "Open a phone page on crownmartbd.com, then save it here for later.";
    return;
  }
  saveNote.textContent = saved.length + " phone(s) saved on this device only.";
  saved.forEach((item) => {
    const li = document.createElement("li");
    const link = document.createElement("a");
    link.href = item.url;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = item.title;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.title = "Remove";
    remove.setAttribute("aria-label", "Remove " + item.title);
    remove.textContent = "×";
    remove.addEventListener("click", () => {
      chrome.storage.local.get({ savedPhones: [] }, (data) => {
        const next = data.savedPhones.filter((phone) => phone.url !== item.url);
        chrome.storage.local.set({ savedPhones: next }, () => renderSaved(next));
      });
    });
    li.append(link, remove);
    savedList.appendChild(li);
  });
}

document.getElementById("save-current").addEventListener("click", () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs && tabs[0];
    let url;
    try {
      url = new URL(tab && tab.url ? tab.url : "");
    } catch (error) {
      url = null;
    }
    const isPhonePage = url &&
      (url.hostname === "crownmartbd.com" || url.hostname === "www.crownmartbd.com") &&
      url.pathname.startsWith("/mobile/");
    if (!isPhonePage) {
      saveNote.textContent = "This is not a Crown Mart BD phone page. Open a phone page first, then save it.";
      return;
    }
    const cleanUrl = url.origin + url.pathname;
    const title = (tab.title || cleanUrl).replace(/\s*[|\-–—]\s*Crown Mart BD\s*$/i, "").trim();
    chrome.storage.local.get({ savedPhones: [] }, (data) => {
      const saved = [
        { title: title || cleanUrl, url: cleanUrl },
        ...data.savedPhones.filter((phone) => phone.url !== cleanUrl)
      ].slice(0, 30);
      chrome.storage.local.set({ savedPhones: saved }, () => renderSaved(saved));
    });
  });
});

chrome.storage.local.get({ recentSearches: [], savedPhones: [] }, (data) => {
  renderRecent(data.recentSearches);
  renderSaved(data.savedPhones);
});
input.focus();
