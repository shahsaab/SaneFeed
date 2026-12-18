# Chrome Web Store Submission Guide — SaneFeed for LinkedIn

Use this checklist and copy-paste metadata when submitting `dist/sanefeed-v1.0.0.zip` on the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole).

---

## 1. Store Listing Tab

- **Title:** `SaneFeed for LinkedIn`
- **Summary (≤ 132 chars):**
  `Filter out LinkedIn feed noise by hiding or collapsing posts containing custom muted words, phrases, or preset packs.`
- **Category:** `Workflow & Planning` (or `Productivity`)
- **Language:** `English`

### Detailed Description (Copy & Paste)

```text
Keep your LinkedIn feed focused on what actually matters to you.

SaneFeed for LinkedIn lets you mute custom words and phrases so matching posts are automatically hidden—or collapsed into a clean, unobtrusive "Show" bar—as you scroll.

KEY FEATURES
• Custom Muted Words & Phrases: Add any keyword or phrase (e.g., "SaaS is dead", "software is dead") and remove it anytime with one click. Changes apply live without refreshing.
• One-Click Preset Packs: Instantly add starter lists for Doomer Hype, Engagement Bait, or Hustle Clichés.
• Hide or Collapse Mode: Hide posts completely or replace them with a slim placeholder bar so you can reveal a post whenever you're curious.
• Whole-Word Matching: Optional word-boundary mode so muting "ai" won't accidentally hide "email" or "daily".
• Live Count & Quick Pause: See how many posts were muted on the current page via the toolbar badge, or pause filtering with a single switch.
• Import & Export: Back up or share your filter list as JSON.

100% LOCAL & PRIVATE
SaneFeed runs strictly inside your browser on linkedin.com. It requests only the "storage" permission to save your preferences. No analytics, no tracking, no accounts, and no data ever leaves your device.

DISCLAIMER
SaneFeed is an independent open-source extension and is not affiliated with, endorsed by, or sponsored by LinkedIn Corporation.
```

---

## 2. Graphic Assets

| Asset | Dimensions | Status |
|---|---|---|
| Store Icon | `128 × 128` PNG | Ready: `icons/icon128.png` |
| Small Promo Tile | `440 × 280` PNG | Ready: `store/promo-small-440x280.png` |
| Screenshots (1–5) | `1280 × 800` or `640 × 400` PNG/JPEG | Take 1–2 screenshots on LinkedIn showing the SaneFeed popup open + Collapse mode placeholder bar |

> **Tip for screenshots:** Open LinkedIn at `1280 × 800`, open the SaneFeed popup, and capture a clean screenshot showing your muted chips + a collapsed post bar in the background. Avoid showing private messages or sensitive profile info.

---

## 3. Privacy Practices Tab (Exact Answers)

### Single Purpose Description
```text
Filters LinkedIn feed posts locally in the user's browser by hiding or collapsing posts that match user-configured muted words and phrases.
```

### Permission Justifications
- **`storage`:**
  ```text
  Used exclusively to save the user's custom muted words/phrases and display preferences (enabled state, hide vs. collapse mode, whole-word matching) via chrome.storage.sync.
  ```
- **Host permission (`https://www.linkedin.com/*` via content script):**
  ```text
  Required so the content script can inspect LinkedIn feed post text locally in-memory and apply CSS classes to hide or collapse posts matching the user's muted phrases.
  ```
- **Are you using remote code?**
  - Select **No, I am not using remote code**.

### Data Usage Disclosures
- Check: **This extension does NOT collect or use user data** (leave all data collection boxes unchecked).
- Certify all three compliance checkboxes (no selling data, no unrelated use, no creditworthiness/lending use).
- **Privacy Policy URL:**
  - Once your repo is pushed to GitHub, paste the direct URL to your `PRIVACY.md` file:
    `https://github.com/<your-username>/SaneFeed/blob/main/PRIVACY.md`

---

## 4. Distribution & Publishing

1. Register your Chrome Web Store Developer account (one-time $5 fee) and verify your email.
2. Upload `dist/sanefeed-v1.0.0.zip`.
3. Fill in the Store Listing and Privacy Practices tabs using the text above.
4. Click **Submit for review** (initial review usually takes 1–3 business days).

### Bonus: Publish Free on Microsoft Edge Add-ons
You can upload the exact same `dist/sanefeed-v1.0.0.zip` to [Microsoft Partner Center (Edge Add-ons)](https://partner.microsoft.com/en-us/dashboard/microsoftedge) with **no developer fee**.
