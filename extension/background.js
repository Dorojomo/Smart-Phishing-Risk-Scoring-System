const EXTENSION_AUTH_MESSAGE_TYPE = "NETFILTER_EXTENSION_AUTH";

// badge setlemek için yardımcı fonksiyon
function setTabBadge(tabId, isPhishing) {
    const text = isPhishing ? "!!!" : "OK";
    const color = isPhishing ? "#EF4444" : "#10B981"; // Red vs Green

    chrome.action.setBadgeText({ text: text, tabId: tabId });
    chrome.action.setBadgeBackgroundColor({ color: color, tabId: tabId });
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message?.type !== EXTENSION_AUTH_MESSAGE_TYPE) {
        return;
    }

    const token = message.payload?.token ?? null;
    const operation = token
        ? chrome.storage.local.set({ token })
        : chrome.storage.local.remove("token");

    operation
        .then(() => {
            console.log(
                token
                    ? "Token synchronized from web app."
                    : "Token cleared from extension storage."
            );
            sendResponse({ ok: true });
        })
        .catch((error) => {
            console.error("Failed to synchronize auth token.", error);
            sendResponse({ ok: false, error: error.message });
        });

    return true;
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "SCAN_HOVERED_LINK") {
    // Get the token using the content.js bridge
    chrome.storage.local.get(["token"], async (result) => {
      const token = result?.token;

      if (!token) {
          console.warn("No token found. User must log in to scan.");
          sendResponse({ error: "Unauthorized" });
          return;
      }

      try {
        const response = await fetch("https://api.netfilter.tech/api/scan", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({ url: message.url })
        });

        // Checking if response is actually OK before parsing JSON
        if (!response.ok) {
            const errorText = await response.text();
            console.error(`Backend error (${response.status}):`, errorText);
            sendResponse(null);
            return;
        }

        const data = await response.json();
        sendResponse(data);
        console.log("Hover Scan Result for:", message.url, data);
      } catch (error) {
        console.error("Hover scan failed:", error);
        sendResponse(null);
      }
    });
    return true;
  }
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
    //sayfa tamamen yüklendiğinde ve URL http ile başlıyorsa tarama yap
    if (changeInfo.status === 'complete' && tab.url && tab.url.startsWith('http')) {
        try {
            //token'ı dinamik olarak almak için storage'dan çekiyoruz
            const storage = await chrome.storage.local.get("token");
            const token = storage.token;

            //token yoksa uyarı verip tarama yapmıyoruz
            if (!token) {
                console.warn("No token found in storage. Skipping background scan.");
                return;
            }

            const response = await fetch('https://api.netfilter.tech/api/scan', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    // Background taramada da Authorization header'ını dinamik olarak ekliyoruz
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ url: tab.url })
            });

            if (response.status === 401) {
                console.error("Auth failed: Token is expired or invalid for background scan.");
                return;
            }

            if (!response.ok) {
                console.error(`API Error: ${response.status}`);
                return;
            }

            const data = await response.json();
            setTabBadge(tabId, data.isPhishing);
            console.log("Background Scan Result for:", tab.url, data);

        } catch (err) {
            console.error("Badge Update Error:", err);
            // Clear badge if scan fails
            chrome.action.setBadgeText({ text: "", tabId: tabId });
        }
    }
});