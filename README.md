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

## Repository layout

```
index.html          Project page for GitHub Pages
README.md           This file
build.sh            Rebuilds the download zip from extension/
downloads/
  simple-adblock-edge.zip   The file the Download button serves
.github/workflows/
  release.yml       Optional: attaches the zip to a Release when you push a tag
.nojekyll           Tells GitHub Pages to serve files as-is
extension/
  manifest.json     Extension manifest (Manifest V3)
  background.js     Registers scripts and handles the on/off switch
  rules.json        Network blocking rules
  content.css       Generic ad-container hiding
  yt-main.js        YouTube: strips ad data (runs in the page context)
  yt-ads.js         YouTube: skips ads, removes the warning popup
  yt.css            YouTube: hides ad elements
  twitch-ads.js     Twitch: mutes and hides the player during ads
  twitch.css        Twitch: hides ad overlays
  popup.html/js     Toolbar popup
```

## Publish the project page

1. Create a GitHub repository and push these files to the `main` branch.
2. Go to **Settings > Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
4. After a minute the page is live at `https://<your-username>.github.io/<repo-name>/`. Its download and issue links fill in automatically.

The **Download** button serves `downloads/simple-adblock-edge.zip` straight from the repository, so it works as soon as the files are pushed.

## Updating the download

After you change anything in `extension/`, rebuild the zip and commit it:

```
./build.sh
git add downloads/simple-adblock-edge.zip
git commit -m "Update download"
git push
```

`build.sh` needs `bash` and `zip` (built in on macOS and Linux; on Windows use WSL or Git Bash). Alternatively, zip the `extension` folder yourself: put its contents inside a folder named `simple-adblock-edge`, zip that folder, and replace the file in `downloads/`.

## Releases (optional)

Push a version tag and the included GitHub Action attaches a fresh zip to a Release automatically:

```
git tag v1.3.0
git push origin v1.3.0
```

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
