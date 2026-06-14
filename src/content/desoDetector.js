const DESO_HOSTS = ["diamondapp.com", "focus.xyz", "openfund.com", "deso.org"];

function findDeSoLinks() {
  return Array.from(document.querySelectorAll('a[href]'))
    .map((anchor) => anchor.href)
    .filter((href) => DESO_HOSTS.some((host) => href.includes(host)))
    .slice(0, 8);
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === "WAVERLY_SCAN_PAGE") {
    sendResponse({ links: findDeSoLinks() });
  }
});
