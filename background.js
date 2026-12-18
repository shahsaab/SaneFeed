const DEFAULT_SETTINGS = {
  enabled: true,
  keywords: ["saas is dead", "software is dead"],
  displayMode: "hide", // "hide" | "collapse"
  wholeWord: false
};

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.get(null, (existing) => {
    const toSet = {};
    for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
      if (existing[key] === undefined) {
        toSet[key] = value;
      }
    }
    if (Object.keys(toSet).length > 0) {
      chrome.storage.sync.set(toSet);
    }
  });
});

chrome.runtime.onMessage.addListener((message, sender) => {
  if (message?.type !== "UPDATE_BADGE" || !sender.tab?.id) {
    return;
  }

  const tabId = sender.tab.id;
  const count = Number(message.count) || 0;
  const enabled = Boolean(message.enabled);

  if (!enabled) {
    chrome.action.setBadgeText({ tabId, text: "OFF" });
    chrome.action.setBadgeBackgroundColor({ tabId, color: "#64748b" });
    return;
  }

  chrome.action.setBadgeText({
    tabId,
    text: count > 0 ? (count > 99 ? "99+" : String(count)) : ""
  });
  chrome.action.setBadgeBackgroundColor({ tabId, color: "#0284c7" });
});
