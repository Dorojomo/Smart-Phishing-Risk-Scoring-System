document.getElementById('send-btn').addEventListener('click', async () => {
    const urlValue = document.getElementById('input-url').value.trim();
    const resultDiv = document.getElementById('result');
    
    const storage = await chrome.storage.local.get("token");
    const token = storage.token;

    if (!token) {
        resultDiv.innerText = "Please log in from the NetFilter web app first.";
        resultDiv.style.color = "#fb7185";
        return;
    }

    const urlPattern = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([\/\w .-]*)*\/?$/;
    if (!urlPattern.test(urlValue)) {
        resultDiv.innerText = "Type mismatch: not a valid URL";
        resultDiv.style.color = "#fb7185";
        return;
    }

    resultDiv.innerText = "Scanning...";
    resultDiv.style.color = "";

    try {
        const response = await fetch('https://api.netfilter.tech/api/scan', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` // Dynamic Header
            },
            body: JSON.stringify({ url: urlValue })
        });

        if (response.status === 401) {
            throw new Error("Unauthorized: Token has expired or is invalid.");
        }
        if (!response.ok) throw new Error(`Server error: ${response.status}`);

        const data = await response.json();

        resultDiv.innerHTML = `
            <div style="margin-bottom: 5px;">
                <strong>Phishing:</strong> ${data.isPhishing ? "Yes!" : "No."}
            </div>
            <div>
                <strong>Score:</strong> %${(data.riskScore).toFixed(1)}
            </div>
            <div style="margin-top: 5px; font-size: 10px; opacity: 0.7;">
                Target: ${data.target || urlValue}
            </div>
        `;
        //updateBadge(data.isPhishing); //manual url detection sorgusu için opsiyonel
    } catch (error) {
        resultDiv.innerText = error.message;
        console.error("Communication Error:", error);
    }
});