# Privacy Policy

Simple Ad & Tracker Blocker

Last updated: December 18, 2026

## The short version

**This extension does not collect any information about you.** It has no accounts, no analytics, no tracking and no advertising. It does not send anything to the developer or to anyone else, and it does not sell or share data. It makes no network requests of its own, and everything it does happens inside your browser.

## What it does with your browsing

To block ads and trackers, the extension has to look at the web requests your browser makes and at the addresses of the pages you open. This happens inside your browser. The extension does not record, keep or send those addresses, the contents of pages, your searches or your browsing history. When it blocks a request, the only thing it does is add one to a counter.

## What is saved on your device

The extension saves a small amount of information in your browser's extension storage, on your device only:

- Your two switch settings (ads on or off, trackers on or off).
- Two all-time numbers: how many ads and how many trackers it has blocked.
- For each open tab, how many ads and trackers were blocked on the current page. This is kept for the browser session and cleared when the tab closes or loads a new page.
- On YouTube tabs only, one timestamp in that tab's session storage, used to avoid reloading the page in a loop. It is removed when the tab closes.

The extension does not use sync storage, so it does not copy any of this to your other devices. You can clear the all-time numbers with the **Reset totals** button in the popup. Removing the extension deletes everything it has saved.

## What it sends over the network

Nothing. The extension contains no code that sends information anywhere. It has no servers, no analytics, no crash reporting and no remote code or fonts. Its block lists are files inside the extension.

You can check this yourself. The source code is in this repository. In Edge, you can also go to `edge://extensions`, turn on Developer mode, open the extension's service worker, and look at its Network tab: the only requests you will see are to the extension's own files.

## Changes it makes while you browse

These are not data collection, but you may want to know about them because websites can see their effect:

- It blocks requests to known ad and tracking services.
- It removes tracking codes (such as `utm_source` and `fbclid`) from the addresses you open before the page loads.
- It sends a Global Privacy Control signal: a `Sec-GPC: 1` header on your requests and `navigator.globalPrivacyControl` set to true on pages. This tells websites that you opt out of the sale or sharing of your data. Like any signal from your browser, the websites you visit can see it, and each site decides whether to honor it.
- On YouTube and Twitch, it changes how ads are handled in the page, locally in your browser.

## Why it asks for its permissions

- **Access to all websites:** needed to block requests and run its page scripts on any site you visit. It is used only inside your browser, as described above.
- **declarativeNetRequest:** lets the extension block requests and clean links using its rule files.
- **declarativeNetRequestFeedback:** lets it count the requests it blocks, so the popup can show the numbers. This works only when the extension is loaded unpacked.
- **scripting:** lets it switch its page scripts on and off with the toolbar switches.
- **storage:** lets it remember your settings and totals.
- **webNavigation:** lets it start a fresh page count when a page loads.

## Third parties

None. No information is shared with anyone.

The project page for this extension is hosted on GitHub Pages, and the code and download are hosted on GitHub. When you visit them, GitHub may process your visit under [GitHub's privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement). The project page itself loads no third-party scripts or fonts, uses no analytics and sets no cookies.

## Changes to this policy

If this policy changes, the new version will be published in this file and the date at the top will be updated.

## Contact

Questions about privacy can be raised by [opening an issue](https://github.com/jon6th8/simple-ad-blocker/issues) in this repository.
