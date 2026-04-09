// AUTH SYNC
const EXTENSION_AUTH_MESSAGE_TYPE = "NETFILTER_EXTENSION_AUTH";

window.addEventListener("message", (event) => {
  if (event.source !== window) {
    return;
  }

  const { data } = event;
  if (
    !data ||
    data.source !== "netfilter-web-app" ||
    data.type !== EXTENSION_AUTH_MESSAGE_TYPE
  ) {
    return;
  }

  chrome.runtime.sendMessage({
    type: EXTENSION_AUTH_MESSAGE_TYPE,
    payload: {
      token: data.payload?.token ?? null,
    },
  });
});

// HOVER SCAN
let hoverTimer;
const localScanCache = new Map();
document.addEventListener("mouseover", (event) => {
    // Find the link
    const link = event.target.closest("a");
    if (!link) return;

    // Extract the REAL URL
    let rawUrl = link.href;

    if (rawUrl.includes("google.com/url?q=")) {
        const urlParams = new URLSearchParams(new URL(rawUrl).search);
        rawUrl = urlParams.get("q"); // This extracts the link
    }

    // Check Local Cache first (to not send multiple requests per link)
    if (localScanCache.has(rawUrl)) {
        const cachedResult = localScanCache.get(rawUrl);
        applyStyle(link, cachedResult);
        return;
    }

    // Clean up the URL
    if (!rawUrl || !rawUrl.startsWith("http")) return;
    hoverTimer = setTimeout(() => {
        chrome.runtime.sendMessage({ type: "SCAN_HOVERED_LINK", url: rawUrl }, (response) => {
            if (response && response.isPhishing !== undefined) {
                localScanCache.set(rawUrl, response);
                applyStyle(link, response);
            }
        })
    });
}, 800);

document.addEventListener("mouseout", () => clearTimeout(hoverTimer));

function applyStyle(link, response) {
    link.style.transition = "color 0.3s ease";
    link.style.color = response.isPhishing ? "#ff4d4d" : "#2ecc71";
    //link.style.fontWeight = "bold";
    link.title = response.isPhishing ? "!!! High Risk Site!" : "Verified Safe";
}