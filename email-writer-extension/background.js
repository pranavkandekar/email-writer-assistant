chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {

    if (request.action === "generateEmail") {

        fetch('http://localhost:8080/api/email/generate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(request.data)
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('API request failed');
            }
            return response.text();
        })
        .then(data => sendResponse({ success: true, data: data }))
        .catch(error => {
            sendResponse({ success: false, error: error.message });
        });

        return true;
    }
});