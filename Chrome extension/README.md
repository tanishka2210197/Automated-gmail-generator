# Smart Email Reply Generator (Chrome/Brave Extension)

An AI-powered browser extension that reads email content on Gmail and generates smart reply suggestions using the OpenAI API.

## Features
- 📨 **1-Click Extraction**: Reads the current email thread in Gmail.
- 🤖 **AI-Generated Replies**: Produces 3 context-aware replies: Professional, Casual, and Short quick reply.
- 📋 **Seamless Integration**: Copy to clipboard or directly insert the reply into the Gmail compose box.
- 🔒 **Secure**: Stores the OpenAI API key locally in your browser storage.

## Files Structure
```
.
├── background.js     # Background service worker
├── content.js        # Script that runs directly on Gmail to extract text and insert replies
├── manifest.json     # Chrome Extension configuration
├── popup.html        # Extension UI layout
├── popup.js          # Extension UI logic and AI API communication
├── styles.css        # Extension UI styling
└── README.md         # Documentation
```

## Setup & Installation Instructions

### Wait, before you start, you'll need an OpenAI API Key:
1. Go to [OpenAI Platform](https://platform.openai.com/api-keys).
2. Generate a new API key and copy it.

### Step 1: Load the Extension locally (Developer Mode)
1. Open Chrome or Brave and go to the extensions page: `chrome://extensions/`
2. Toggle on **"Developer mode"** in the top-right corner.
3. Click on the **"Load unpacked"** button in the top-left area.
4. Select the folder containing this extension's files (`Chrome extension/`).

### Step 2: Configure & Use
1. Open an email in Gmail.
2. Click the new extension icon in your browser toolbar.
3. On first use, paste your **OpenAI API Key** into the setup screen and click **Save Key**.
4. Click **"Analyze Email & Generate Replies"**.
5. The extension will read the currently open email and generate 3 tailored replies.
6. Click **"Copy"** to copy it to your clipboard, or **"Insert to Gmail"** to automatically paste it into the Gmail reply box (Make sure you clicked "Reply" in Gmail first so the compose box is visible!).

## Packaging and Publishing to the Chrome Web Store

1. **Test Thoroughly**: Make sure the extension works exactly as expected.
2. **Icons**: Add icons (16x16, 48x48, 128x128) and reference them in your `manifest.json`.
3. **Zip the folder**: Compress all the extension files into a `.zip` file (do not include the parent directory, just the files themselves).
4. **Chrome Developer Dashboard**:
   - Go to the [Chrome Developer Dashboard](https://chrome.google.com/webstore/devconsole/).
   - Pay the one-time $5 developer registration fee if you haven't already.
   - Click "New Item" and upload your `.zip` file.
   - Fill out the store listing details (Description, Screenshots, Privacy Policy). 
   - Since this extension accesses web content and uses external APIs, you will need a Privacy Policy stating how data is handled (not stored on your servers, just passed to OpenAI).
   - "Submit for Review". The review process typically takes 1-3 days.
