# Simple Ad Blocker for Microsoft Edge

A small, open-source Manifest V3 extension that blocks ad and tracker requests, hides leftover ad boxes, and has extra handling for YouTube and Twitch.

**Project page:** see `index.html` (served by GitHub Pages).

## Features

- Blocks requests to common ad and tracker networks (static rules in `extension/rules.json`)
- Hides leftover ad containers (`extension/content.css`)
- **YouTube:** strips ad data from player and feed responses, skips ads that still load, and removes the ad blocker warning popup
- **Twitch:** hides ad banners and mutes/hides the player during ads
- Toolbar switch that turns every feature on or off together
- No accounts, analytics, network calls of its own, or remote code

## Install

1. Download [`downloads/simple-adblock-edge.zip`](downloads/simple-adblock-edge.zip) and unzip it.
2. In Edge, open `edge://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the unzipped `simple-adblock-edge` folder (the one containing `manifest.json`).
4. Pin the extension from the puzzle-piece menu.


## Customizing

- **Add blocked domains:** add a rule to `extension/rules.json`. Every rule needs a unique `id`.
- **Hide more elements:** add selectors to `extension/content.css`. Match whole class names (`[class~="name"]`) rather than parts of words to avoid hiding real content.
- **Debugging:** open DevTools, go to the Console, and filter for `[SAB]`.

## Limitations

- Twitch ads are inserted into the stream itself, so they can only be hidden and muted, not removed.
- YouTube and Twitch change often, so those features may need updates.
- The block list is small compared with large community filter lists.
- Some sites' terms of service don't allow ad blockers. Use at your own discretion.

This project is not affiliated with Microsoft, Google, YouTube or Twitch.
