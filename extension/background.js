// Two independent features, each with a network ruleset and (optionally) content scripts:
//   ads      -> rules.json          + page cleanup, YouTube and Twitch scripts
//   trackers -> tracker_rules.json  + Global Privacy Control script
// Content scripts are registered dynamically so each toggle can switch its own scripts on and off.

const FEATURES = {
  ads: {
    ruleset: "ad_rules",
    scripts: [
      { id: "sab-generic", matches: ["<all_urls>"], css: ["content.css"],
        runAt: "document_start", allFrames: true },
      { id: "sab-yt-main", matches: ["*://*.youtube.com/*"], js: ["yt-main.js"], css: ["yt.css"],
        runAt: "document_start", allFrames: true, world: "MAIN" },
      { id: "sab-yt-iso", matches: ["*://*.youtube.com/*"], js: ["yt-ads.js"],
        runAt: "document_start", allFrames: true },
      { id: "sab-twitch", matches: ["*://*.twitch.tv/*"], js: ["twitch-ads.js"], css: ["twitch.css"],
        runAt: "document_start" }
    ]
  },
  trackers: {
    ruleset: "tracker_rules",
    scripts: [
      { id: "sab-privacy-main", matches: ["<all_urls>"], js: ["privacy-main.js"],
        runAt: "document_start", allFrames: true, world: "MAIN" }
    ]
  }
};
const NAMES = Object.keys(FEATURES);

async function getState() {
  const s = await chrome.storage.local.get(["ads", "trackers", "enabled"]);
  return {
    // "enabled" was the single switch in versions before 1.4.0
    ads: typeof s.ads === "boolean" ? s.ads : (typeof s.enabled === "boolean" ? s.enabled : true),
    trackers: typeof s.trackers === "boolean" ? s.trackers : true
  };
}

async function applyState(state, { rebuild = false } = {}) {
  const enable = [], disable = [];
  for (const n of NAMES) (state[n] ? enable : disable).push(FEATURES[n].ruleset);
  await chrome.declarativeNetRequest.updateEnabledRulesets({
    enableRulesetIds: enable, disableRulesetIds: disable
  });

  const registered = new Set((await chrome.scripting.getRegisteredContentScripts()).map((s) => s.id));
  const remove = [], add = [];
  for (const n of NAMES) {
    for (const s of FEATURES[n].scripts) {
      if (registered.has(s.id) && (rebuild || !state[n])) remove.push(s.id);
      if (state[n]) add.push(s);
    }
  }
  if (remove.length) await chrome.scripting.unregisterContentScripts({ ids: remove });
  const stillThere = new Set((await chrome.scripting.getRegisteredContentScripts()).map((s) => s.id));
  const toAdd = add.filter((s) => !stillThere.has(s.id));
  if (toAdd.length) await chrome.scripting.registerContentScripts(toAdd);
}

// Run state changes one at a time so quick clicks can't overlap
let queue = Promise.resolve();
function serial(fn) {
  const run = queue.then(fn, fn);
  queue = run.catch(() => {});
  return run;
}


// ---------- Blocked-request counters ----------
// Counts requests blocked by our rules, split into ads and trackers by which ruleset blocked them.
// Link cleaning and the privacy header also match rules, but they are not "blocks", so they are not counted.
// The browser only reports rule matches to unpacked extensions (it is a debugging event),
// so counting works when the extension is loaded as described in the install steps.
const RULESET_FEATURE = { ad_rules: "ads", tracker_rules: "trackers" };
const COUNTING = !!(chrome.declarativeNetRequest && chrome.declarativeNetRequest.onRuleMatchedDebug);
const blockRules = new Set();                       // "rulesetId:ruleId" of rules whose action is "block"
const counters = { tabs: {}, totals: { ads: 0, trackers: 0 } };
const dirtyTabs = new Set();
let flushTimer = null;

chrome.action.setBadgeBackgroundColor({ color: "#1f4fe0" });
if (chrome.action.setBadgeTextColor) chrome.action.setBadgeTextColor({ color: "#ffffff" });

const ready = (async () => {
  try {
    for (const rs of chrome.runtime.getManifest().declarative_net_request.rule_resources) {
      const rules = await (await fetch(chrome.runtime.getURL(rs.path))).json();
      for (const r of rules) if (r.action.type === "block") blockRules.add(rs.id + ":" + r.id);
    }
    const local = await chrome.storage.local.get("totals");
    if (local.totals) {
      counters.totals = { ads: local.totals.ads | 0, trackers: local.totals.trackers | 0 };
    }
    const session = await chrome.storage.session.get("tabs");
    if (session.tabs) counters.tabs = session.tabs;
  } catch (e) { console.error("[SAB] counters setup failed", e); }
})();

function badgeText(n) {
  if (n <= 0) return "";
  if (n < 1000) return String(n);
  if (n < 10000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "k";
  if (n < 1000000) return Math.round(n / 1000) + "k";
  return Math.round(n / 1000000) + "M";
}

function scheduleFlush() {
  if (flushTimer) return;
  flushTimer = setTimeout(flush, 300);
}

async function flush() {
  flushTimer = null;
  const ids = [...dirtyTabs];
  dirtyTabs.clear();
  try {
    await chrome.storage.session.set({ tabs: counters.tabs });
    await chrome.storage.local.set({ totals: counters.totals });
  } catch (e) {}
  for (const id of ids) {
    const t = counters.tabs[id];
    try { await chrome.action.setBadgeText({ tabId: id, text: t ? badgeText(t.ads + t.trackers) : "" }); }
    catch (e) { /* tab already closed */ }
  }
}

function record(info) {
  const feature = RULESET_FEATURE[info.rule.rulesetId];
  if (!feature || !blockRules.has(info.rule.rulesetId + ":" + info.rule.ruleId)) return;
  counters.totals[feature]++;
  const tabId = info.request.tabId;
  if (tabId >= 0) {
    const t = counters.tabs[tabId] || (counters.tabs[tabId] = { ads: 0, trackers: 0 });
    t[feature]++;
    dirtyTabs.add(tabId);
  }
  scheduleFlush();
}

if (COUNTING) {
  chrome.declarativeNetRequest.onRuleMatchedDebug.addListener((info) => { ready.then(() => record(info)); });
}

// A new page load in a tab starts that tab's count again. This uses the start of the navigation,
// not the commit: a blocked request can arrive right as the page commits and must not be wiped.
chrome.webNavigation.onBeforeNavigate.addListener((d) => {
  if (d.frameId !== 0 || d.documentLifecycle === "prerender") return;
  ready.then(() => {
    delete counters.tabs[d.tabId];
    dirtyTabs.add(d.tabId);
    scheduleFlush();
  });
});
chrome.tabs.onRemoved.addListener((tabId) => {
  ready.then(() => { delete counters.tabs[tabId]; dirtyTabs.delete(tabId); scheduleFlush(); });
});

async function getStats(tabId) {
  await ready;
  const t = counters.tabs[tabId] || { ads: 0, trackers: 0 };
  return { ads: t.ads, trackers: t.trackers, totals: { ...counters.totals }, counting: COUNTING };
}
async function resetTotals() {
  await ready;
  counters.totals = { ads: 0, trackers: 0 };
  scheduleFlush();
}

chrome.runtime.onInstalled.addListener(() => serial(async () => {
  try { await applyState(await getState(), { rebuild: true }); }
  catch (e) { console.error("[SAB] setup failed", e); }
}));

chrome.runtime.onStartup.addListener(() => serial(async () => {
  try { await applyState(await getState()); }
  catch (e) { console.error("[SAB] startup failed", e); }
}));

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg && msg.type === "stats") {
    getStats(Number(msg.tabId)).then(sendResponse, (e) => sendResponse({ error: String((e && e.message) || e) }));
    return true;
  }
  if (msg && msg.type === "reset-totals") {
    resetTotals().then(() => getStats(Number(msg.tabId))).then(sendResponse, (e) => sendResponse({ error: String((e && e.message) || e) }));
    return true;
  }
  serial(async () => {
    try {
      if (msg && msg.type === "set" && NAMES.includes(msg.feature)) {
        await chrome.storage.local.set({ [msg.feature]: !!msg.value });
        await applyState(await getState());
      }
      sendResponse(await getState());
    } catch (e) {
      sendResponse({ error: String((e && e.message) || e) });
    }
  });
  return true; // keep the channel open for the async response
});
