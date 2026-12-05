chrome.action.onClicked.addListener(async (tab) => {
  if (!/^https?:/.test(tab.url)) return;

  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ["numbers.js", "content.js"],
  });
});
