# SaneFeed for LinkedIn

[![Manifest V3](https://img.shields.io/badge/Manifest-V3-0284c7?style=flat-square)](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3)
[![Browsers](https://img.shields.io/badge/Browsers-Chrome%20%7C%20Brave%20%7C%20Edge-0d9488?style=flat-square)](#installation)
[![License: MIT](https://img.shields.io/badge/License-MIT-64748b?style=flat-square)](LICENSE)

> **Keep your LinkedIn feed sane.** A lightweight, 100% local Manifest V3 browser extension that hides or collapses LinkedIn posts matching your custom muted words, phrases, or preset packs.

---

## Why SaneFeed?

Tired of scrolling past *"SaaS is dead"*, *"software is dead"*, engagement bait, and repetitive hustle clichés? SaneFeed lets you curate your own LinkedIn feed in seconds—without tracking, accounts, or bloat.

## Features

- **Custom Keyword & Phrase Filtering** — Add any muted words or phrases as removable chips; changes apply live without reloading LinkedIn.
- **One-Click Preset Packs** — Quickly mute common feed noise (*Doomer Hype*, *Engagement Bait*, *Hustle Clichés*).
- **Hide or Collapse Mode** — Choose between silently hiding matching posts or replacing them with a slim `"Show"` reveal bar.
- **Whole-Word Matching** — Optional word-boundary mode so muting `"ai"` won't accidentally hide `"email"` or `"daily"`.
- **Master Pause Toggle & Live Badge** — Pause filtering anytime and see the live count of muted posts on your active LinkedIn tab.
- **Import / Export JSON** — Back up or share your filter configuration.
- **Privacy-First** — Requests only the `storage` permission. Zero tracking, zero external requests, 100% local. See [PRIVACY.md](PRIVACY.md).

## Installation

### From Source (Chrome, Brave, Edge)

No build step is required.

1. Clone or download this repository.
2. Open your browser's extensions page:
   - **Chrome:** `chrome://extensions/`
   - **Brave:** `brave://extensions/`
   - **Edge:** `edge://extensions/`
3. Toggle **Developer mode** on.
4. Click **Load unpacked** and select the `SaneFeed` folder.
5. Pin **SaneFeed for LinkedIn** to your toolbar and open [linkedin.com](https://www.linkedin.com).

## Packaging for Chrome Web Store / Edge Add-ons

Run the included packaging script on Windows PowerShell to build a clean store-ready `.zip` (excluding docs, scripts, and store assets):

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\package.ps1
```

The archive is written to `dist/sanefeed-v1.0.0.zip`. See [store/STORE_LISTING.md](store/STORE_LISTING.md) for the complete Chrome Web Store submission checklist and copy-paste permission justifications.

## Project Structure

```text
SaneFeed/
├── manifest.json            # Manifest V3 configuration
├── background.js            # Seeds defaults & updates the live tab badge count
├── content.js               # Debounced MutationObserver feed filter for linkedin.com
├── content.css              # Styles for hidden posts and collapse reveal bars
├── popup.html               # Extension popup layout
├── popup.css                # Popup styling
├── popup.js                 # State management, presets, and JSON import/export
├── icons/                   # 16px, 48px, and 128px extension icons
├── scripts/
│   └── package.ps1          # Builds clean store-ready release zip
├── store/
│   ├── STORE_LISTING.md     # Chrome Web Store submission copy & checklist
│   └── promo-small-440x280.png
├── PRIVACY.md               # Privacy policy for Chrome Web Store
└── LICENSE                  # MIT License
```

## Technical Highlights

- **Non-destructive DOM handling:** Uses CSS classes and sibling placeholder nodes rather than mutating LinkedIn's React-managed children, keeping infinite scroll glitch-free.
- **Smooth performance:** Uses `textContent` (avoiding `innerText` layout reflows), debounces `MutationObserver` callbacks with `requestAnimationFrame`, and deduplicates nested post containers.
- **Direct link safety:** Automatically skips `/feed/update/` single-post pages so direct links to shared posts aren't hidden.

## Disclaimer

SaneFeed is an independent open-source project and is not affiliated with, endorsed by, or sponsored by LinkedIn Corporation.
