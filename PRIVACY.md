# Privacy Policy — SaneFeed for LinkedIn

**Effective Date:** December 17, 2026

SaneFeed for LinkedIn ("SaneFeed") is designed with privacy as a core principle. We do not collect, transmit, sell, or share any personal data.

## 1. Data Stored Locally
SaneFeed uses the browser's built-in `chrome.storage.sync` API exclusively to store your own extension settings:
- Your custom muted words and phrases
- Extension preferences (enabled/paused state, hide vs. collapse display mode, and whole-word matching toggle)

This data stays within your browser (and syncs only through your browser's own sync service if you have browser sync enabled). SaneFeed's developers never have access to it.

## 2. How LinkedIn Page Content Is Processed
- SaneFeed's content script runs **only** on `https://www.linkedin.com/*`.
- Post text is inspected strictly in-memory inside your browser tab solely to check whether it matches your configured muted phrases and hide or collapse matching posts locally.
- No post content, profile data, browsing history, or analytics are ever logged, stored, or transmitted to any external server.

## 3. Third-Party Services & Tracking
- **No analytics or telemetry**
- **No ads or affiliate scripts**
- **No external API requests or remote code**

## 4. Permissions Used
- `storage` — Saves your custom muted phrases and display preferences.
- `https://www.linkedin.com/*` (content script host match) — Allows the extension to filter LinkedIn feed posts locally in your browser.

## 5. Contact
If you have any questions about this privacy policy, please open an issue on the project's GitHub repository.
