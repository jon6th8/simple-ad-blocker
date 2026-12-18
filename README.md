<img src="assets/logo.svg" alt="Simple Ad & Tracker Blocker logo" width="96" height="96">

# Simple Ad & Tracker Blocker for Microsoft Edge

A small, open-source Manifest V3 extension that blocks ads and website trackers, cleans tracking codes out of links, and has extra handling for YouTube and Twitch.

See [CHANGELOG.md](CHANGELOG.md) for what changed in each version.

**Privacy:** this extension does not collect any information. It has no accounts, analytics or tracking, and it sends nothing anywhere. See the [privacy policy](PRIVACY.md).

**Project page:** see `index.html` (served by GitHub Pages).

## Features

**Ads** (one switch in the toolbar popup)
- Blocks requests to common ad networks (`extension/rules.json`)
- Hides leftover ad containers (`extension/content.css`)
- **YouTube:** strips ad data from player and feed responses, skips ads that still load, and removes the ad blocker warning popup
- **Twitch:** hides ad banners and mutes/hides the player during ads

**Trackers** (a second, separate switch)
- Blocks requests to more than 80 analytics, session-recording and tracking-pixel services, plus a few tracking endpoints on sites that must otherwise keep working, such as `facebook.com/tr` (`extension/tracker_rules.json`)
- Blocks third-party tracking beacons (`sendBeacon` and link `ping` requests)
- Removes tracking parameters such as `utm_*`, `fbclid`, `gclid` and `msclkid` (38 in all) from the addresses you open
- Sends a Global Privacy Control signal (`Sec-GPC: 1` header and `navigator.globalPrivacyControl`)

**Counters and look**
- The popup shows two separate numbers, **Ads blocked** and **Trackers blocked**, each for the current page and for all time, in a dark layout
- A badge on the toolbar icon shows the total blocked on the current page
- **Reset totals** clears the all-time numbers (it asks for a second click to confirm)
- The counts are blocked requests only. Ads hidden by page clean-up or skipped on YouTube are not included, and neither are cleaned links or the privacy signal

No accounts, analytics, network calls of its own, or remote code.

## Install

1. Download [`downloads/simple-adblock-edge.zip`](downloads/simple-adblock-edge.zip) and unzip it.
2. In Edge, open `edge://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the unzipped `simple-adblock-edge` folder (the one containing `manifest.json`).
4. Pin the extension from the puzzle-piece menu.


## Customizing

- **Add blocked domains:** add a rule to `extension/rules.json` (ads) or `extension/tracker_rules.json` (trackers). Every rule needs an `id` that is unique within its file.
- **Add tracking parameters to strip:** add the name to the `removeParams` list and to the pattern of one of the link-cleaning rules in `tracker_rules.json`. Keep each pattern short: Chromium rejects patterns that compile to more than about 2 KB, which is why there are four rules instead of one. If you need more, add a fifth rule.
- **Hide more elements:** add selectors to `extension/content.css`. Match whole class names (`[class~="name"]`) rather than parts of words to avoid hiding real content.
- **Debugging:** open DevTools, go to the Console, and filter for `[SAB]`.
- **Updating the download:** after changing anything in `extension/`, run `./build.sh` (needs `bash` and `zip`) and commit the new `downloads/simple-adblock-edge.zip`.

## Privacy

**This extension does not collect any information about you.**

- No accounts, no analytics, no tracking, no advertising
- It makes no network requests of its own, so nothing is sent to the developer or to anyone else
- No remote code: the block lists are files inside the extension
- It keeps only your two switch settings and the block counts shown in the popup, on your device. **Reset totals** clears the counts, and removing the extension deletes everything
- It never records the addresses or contents of the pages you visit

The full details, including why it asks for access to all websites and how you can check these claims yourself, are in [PRIVACY.md](PRIVACY.md).

## Permissions

- `declarativeNetRequest` and host access: block requests and clean links on the pages you visit
- `declarativeNetRequestFeedback`: lets the extension count the requests it blocks
- `webNavigation`: lets it start a fresh count when a page loads
- `scripting` and `storage`: switch the page scripts on and off, and remember your settings and totals

## Limitations

- Twitch ads are inserted into the stream itself, so they can only be hidden and muted, not removed.
- YouTube and Twitch change often, so those features may need updates.
- **Counting needs the extension loaded unpacked**, as in the install steps. The browser only reports blocked requests to unpacked extensions. If you ever publish it through a store, the blocking still works but the numbers stay at zero, and the popup says so.
- The block lists are small compared with large community filter lists.
- Tracker blocking does not stop browser fingerprinting or hide your IP address, and Global Privacy Control is a request that sites may ignore. Edge's built-in Tracking prevention works well alongside this extension.
- Removing tracking parameters changes the address you load. A few sites use them for something other than tracking; if a link stops working, turn off **Block trackers**.
- Some sites' terms of service don't allow ad blockers. Use at your own discretion.

This project is not affiliated with Microsoft, Google, YouTube or Twitch.
