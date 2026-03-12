document.addEventListener('DOMContentLoaded', () => {
    const setupSection = document.getElementById('setup-section');
    const mainSection = document.getElementById('main-section');
    const apiKeyInput = document.getElementById('api-key');
    const saveKeyBtn = document.getElementById('save-key-btn');
    const extractBtn = document.getElementById('extract-btn');
    const loading = document.getElementById('loading');
    const repliesContainer = document.getElementById('replies-container');

    // Check if API key exists
    chrome.storage.local.get(['openaiApiKey'], (result) => {
        if (result.openaiApiKey) {
            setupSection.classList.add('hidden');
            mainSection.classList.remove('hidden');
        }
    });

    // Save API key
    saveKeyBtn.addEventListener('click', () => {
        const key = apiKeyInput.value.trim();
        if (key) {
            chrome.storage.local.set({ openaiApiKey: key }, () => {
                setupSection.classList.add('hidden');
                mainSection.classList.remove('hidden');
            });
        }
    });

    // Extract email and generate replies
    extractBtn.addEventListener('click', async () => {
        repliesContainer.innerHTML = '';
        loading.classList.remove('hidden');
        extractBtn.disabled = true;

        try {
            // Get the active tab
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            
            if (!tab.url || !tab.url.includes("mail.google.com")) {
                throw new Error("Please open a Gmail email first.");
            }

            // Tell content script to extract email text
            chrome.tabs.sendMessage(tab.id, { action: "extractEmail" }, async (response) => {
                if (chrome.runtime.lastError) {
                    showError("Could not connect to Gmail page. Please refresh the Gmail tab and try again.");
                    return;
                }

                if (!response || !response.emailText || response.emailText.trim() === "") {
                    showError("No email text found. Make sure an email is open.");
                    return;
                }

                await generateReplies(response.emailText, tab.id);
            });

        } catch (error) {
            showError(error.message);
        }
    });

    async function generateReplies(emailText, tabId) {
        chrome.storage.local.get(['openaiApiKey'], async (result) => {
            const apiKey = result.openaiApiKey;
            
            try {
                const prompt = `
You are an AI assistant that helps to reply to emails.
Given the following email content, generate 3 smart replies:
1. Professional
2. Casual
3. Short quick reply

Email Content:
"""
${emailText}
"""

Return the output EXACTLY as a JSON object with keys: "professional", "casual", "short".
Wait, this string format helps OpenAI return JSON reliably. Example:
{
  "professional": "...",
  "casual": "...",
  "short": "..."
}
`;

                const response = await fetch('https://api.openai.com/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${apiKey}`
                    },
                    body: JSON.stringify({
                        model: "gpt-3.5-turbo",
                        messages: [{ role: "user", content: prompt }],
                        temperature: 0.7,
                        response_format: { type: "json_object" }
                    })
                });

                const data = await response.json();

                if (data.error) {
                    throw new Error(data.error.message);
                }

                const content = JSON.parse(data.choices[0].message.content);
                displayReplies(content, tabId);

            } catch (error) {
                showError("API Error: " + error.message);
            } finally {
                loading.classList.add('hidden');
                extractBtn.disabled = false;
            }
        });
    }

    function displayReplies(replies, tabId) {
        const types = [
            { key: 'professional', label: 'Professional' },
            { key: 'casual', label: 'Casual' },
            { key: 'short', label: 'Short Quick' }
        ];

        types.forEach(({ key, label }) => {
            if (replies[key]) {
                const card = document.createElement('div');
                card.className = 'reply-card';

                card.innerHTML = `
                    <div class="reply-header">${label}</div>
                    <div class="reply-text">${replies[key]}</div>
                    <div class="reply-actions">
                        <button class="action-btn copy-btn">Copy</button>
                        <button class="action-btn insert-btn">Insert to Gmail</button>
                    </div>
                `;

                // Add event listeners
                card.querySelector('.copy-btn').addEventListener('click', () => {
                    navigator.clipboard.writeText(replies[key]);
                    const btn = card.querySelector('.copy-btn');
                    btn.textContent = 'Copied!';
                    setTimeout(() => btn.textContent = 'Copy', 2000);
                });

                card.querySelector('.insert-btn').addEventListener('click', () => {
                    chrome.tabs.sendMessage(tabId, { action: "insertReply", replyText: replies[key] });
                });

                repliesContainer.appendChild(card);
            }
        });
    }

    function showError(message) {
        loading.classList.add('hidden');
        extractBtn.disabled = false;
        repliesContainer.innerHTML = `<div style="color: #ef4444; font-size: 13px; text-align: center; padding: 10px;">${message}</div>`;
    }
});
