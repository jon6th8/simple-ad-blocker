// Runs in the page's own context (trackers feature).
// Tells scripts on the page that the user opts out of data sale/sharing (Global Privacy Control).
(() => {
  try {
    Object.defineProperty(Navigator.prototype, "globalPrivacyControl", {
      get() { return true; },
      configurable: true,
      enumerable: true
    });
  } catch (e) {}
})();
