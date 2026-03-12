chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "extractEmail") {
        // Gmail class for email body is usually '.a3s' or '.ii.gt'
        const emailElements = document.querySelectorAll('.a3s.aiL, .ii.gt');
        
        let emailText = "";
        if (emailElements.length > 0) {
            // Get the text from the most recent email in the thread
            emailText = emailElements[emailElements.length - 1].innerText;
        }

        sendResponse({ emailText: emailText });
        return true;
    }

    if (request.action === "insertReply") {
        // Gmail's compose box is a contenteditable div usually with class 'Am Al editable'
        // But the most reliable cross-language selector is usually aria-label="Message Body"
        const composeBox = document.querySelector('div[aria-label="Message Body"]');
        
        if (composeBox) {
            composeBox.focus();
            // Insert text using document.execCommand to maintain formatting & undo stack
            document.execCommand('insertText', false, request.replyText);
        } else {
            alert("Smart Reply: Please click 'Reply' in Gmail to open the compose box first, then click 'Insert'.");
        }
        return true;
    }
});
