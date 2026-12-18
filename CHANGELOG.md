# Changelog

## 1.5.0 - Counters and dark popup

**Added**
- The popup shows two separate numbers: **Ads blocked** and **Trackers blocked**. Each has a count for the current page and an all-time count.
- A toolbar badge shows the total blocked on the current page.
- **Reset totals** button that clears the all-time counts (two clicks to confirm).
- Dark popup layout. All text meets a 4.5:1 contrast ratio or better (the lowest measured was 6.6:1).

**How counting works**
- Only blocked requests are counted, split by which ruleset blocked them. Link cleaning and the privacy header also match rules, but they are not blocks, so they are not counted. Ads hidden by page clean-up or skipped on YouTube are not counted either.
- The page count starts again on every page load or reload. All-time totals are saved and survive closing and reopening the browser.
- The browser only reports blocked requests to extensions loaded unpacked. If the extension is ever installed another way, blocking still works but the numbers stay at zero, and the popup says so.

**Permissions**
- New: `declarativeNetRequestFeedback` (to count blocked requests) and `webNavigation` (to restart the count on each page load). After updating, reload the extension at `edge://extensions`. Edge may ask you to accept the new permissions.

**Fixed**
- `build.sh` used to keep old files inside the zip when rebuilding, so deleted files stayed in the download. It now replaces the zip, and it leaves out the `_metadata` folder that the browser generates when an extension is loaded.

**Tested** in Chromium with 59 automated checks covering the counters, the badge, per-page reset, the switches, saved totals across a browser restart, the reset button and popup contrast. Not yet run in Edge itself.

## 1.4.0 - Tracker blocking merged in

**Added**
- Tracker blocking, as a second feature with its own switch and its own rule file, `extension/tracker_rules.json` (94 rules):
  - 83 analytics, session-recording and tracking-pixel domains
  - 5 URL patterns for tracking endpoints on sites that must keep working (`facebook.com/tr`, the Facebook pixel script, and three Google ad-measurement paths). The Facebook login script and normal Google pages are not blocked.
  - 1 rule that blocks third-party tracking beacons and link `ping` requests; same-site ones still work
  - 4 rules that remove 38 tracking parameters (`utm_*`, `fbclid`, `gclid`, `msclkid` and others) from page and iframe addresses
  - 1 rule that sends `Sec-GPC: 1` (Global Privacy Control)
- `privacy-main.js`, which sets `navigator.globalPrivacyControl` to true on pages.
- Two independent switches in the popup, **Block ads** and **Block trackers**. Settings from the old single switch carry over (an old "off" becomes ads off).
- The extension is renamed **Simple Ad & Tracker Blocker**.

**Changed**
- Five tracking and measurement domains moved from the ad rules to the tracker rules so each switch controls the right things: `google-analytics.com`, `scorecardresearch.com`, `quantserve.com`, `moatads.com`, `adsafeprotected.com`. The ad rules went from 41 to 36.
- `background.js` now manages the two features separately, registering each feature's page scripts only while its switch is on.

**Fixed**
- The link-cleaning rule was too large for Chromium, which silently ignored it. It is now split into four smaller rules, and a test checks that all 38 parameters are stripped in a single page load.
- Packaging bug: a browser-generated `_metadata` folder could end up in the download zip.

## 1.3.0

**Fixed**
- Some CSS selectors matched inside words, so real elements such as `head-container`, `upload-wrapper` and `read-banner` were hidden. Selectors now match whole class names.
- YouTube: playback speed and mute are restored after an ad is skipped (they used to stay at 16x and muted).
- The toolbar switch now turns every feature off, not just the network rules. Added `background.js` to register the page scripts dynamically.
- Rewritten YouTube responses no longer carry stale length and encoding headers, and `video.play()` is handled when it does not return a Promise.

## 1.2.0

**Added**
- YouTube adblock-warning handling: deeper ad stripping in player, feed, search and watch-page data, removal of the "Ad blockers violate YouTube's Terms of Service" popup, and a one-time reload if the video is stuck afterwards.

## 1.1.0

**Added**
- YouTube: strips ad data from player responses, skips ads that still load, hides ad slots.
- Twitch: hides ad banners and mutes and hides the stream while an ad plays.

## 1.0.0

- First version: network blocking for common ad domains, hiding of leftover ad containers, and a toolbar switch.
