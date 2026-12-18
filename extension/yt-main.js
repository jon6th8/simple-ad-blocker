// Runs in the page's own JS context. Removes ad data from YouTube's responses
// before the player sees it, so there is nothing for the adblock detector to trip on.
(() => {
  const AD_KEYS = ["adPlacements", "playerAds", "adSlots", "adBreakHeartbeatParams"];
  const AD_ITEM_KEYS = [
    "adSlotRenderer", "promotedSparklesWebRenderer", "promotedVideoRenderer",
    "compactPromotedVideoRenderer", "bannerPromoRenderer", "statementBannerRenderer",
    "displayAdRenderer", "inFeedAdLayoutRenderer"
  ];
  const API_RE = /\/youtubei\/v1\/(player|next|browse|search|get_watch|reel\/reel_item_watch)/;

  const log = (...a) => { try { console.debug("[SAB]", ...a); } catch (e) {} };

  // Make our wrapped functions look native so simple tamper checks pass.
  function mask(fake, orig) {
    try {
      Object.defineProperty(fake, "toString", { value: () => Function.prototype.toString.call(orig) });
      Object.defineProperty(fake, "name", { value: orig.name });
      Object.defineProperty(fake, "length", { value: orig.length });
    } catch (e) {}
    return fake;
  }

  function isAdItem(el) {
    if (!el || typeof el !== "object") return false;
    for (const k of AD_ITEM_KEYS) if (k in el) return true;
    const c = el.richItem && el.richItem.content;
    if (c && typeof c === "object") for (const k of AD_ITEM_KEYS) if (k in c) return true;
    return false;
  }

  function shallowStrip(obj) {
    if (!obj || typeof obj !== "object") return obj;
    let hit = false;
    for (const k of AD_KEYS) {
      if (k in obj) { try { delete obj[k]; hit = true; } catch (e) {} }
    }
    if (obj.playerResponse) shallowStrip(obj.playerResponse);
    if (hit) log("stripped ad keys");
    return obj;
  }

  function deepPrune(node, depth = 0) {
    if (!node || typeof node !== "object" || depth > 14) return node;
    if (Array.isArray(node)) {
      for (let i = node.length - 1; i >= 0; i--) {
        if (isAdItem(node[i])) { node.splice(i, 1); log("removed ad item"); }
        else deepPrune(node[i], depth + 1);
      }
      return node;
    }
    for (const k of AD_KEYS) { if (k in node) { try { delete node[k]; } catch (e) {} } }
    for (const k of Object.keys(node)) deepPrune(node[k], depth + 1);
    return node;
  }

  // 1) Cheap strip on any parsed JSON
  const origParse = JSON.parse;
  JSON.parse = mask(function (...args) {
    const result = origParse.apply(this, args);
    try { shallowStrip(result); } catch (e) {}
    return result;
  }, origParse);

  // 2) Deep prune on YouTube API responses
  const origFetch = window.fetch;
  window.fetch = mask(async function (...args) {
    const res = await origFetch.apply(this, args);
    try {
      const url = typeof args[0] === "string" ? args[0] : (args[0] && args[0].url);
      const type = res.headers && res.headers.get("content-type");
      if (url && API_RE.test(url) && type && type.includes("json")) {
        const data = await res.clone().json();
        deepPrune(data);
        const headers = new Headers(res.headers);
        headers.delete("content-length");
        headers.delete("content-encoding");
        return new Response(JSON.stringify(data), {
          status: res.status, statusText: res.statusText, headers
        });
      }
    } catch (e) {}
    return res;
  }, origFetch);

  // 3) Prune the data embedded in the initial page load
  function trap(name) {
    let value;
    try {
      Object.defineProperty(window, name, {
        configurable: true,
        get() { return value; },
        set(v) { try { deepPrune(v); } catch (e) {} value = v; }
      });
    } catch (e) {}
  }
  trap("ytInitialPlayerResponse");
  trap("ytInitialData");
})();
