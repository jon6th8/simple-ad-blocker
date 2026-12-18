const msgEl = document.getElementById("msg");
const noteEl = document.getElementById("note");
const resetBtn = document.getElementById("reset");
const buttons = { ads: document.getElementById("ads"), trackers: document.getElementById("trackers") };
const nf = new Intl.NumberFormat();
const NOTE = "Counts blocked requests. Ads hidden or skipped on the page are not included.";
const NO_COUNT = "Counting only works when the extension is loaded unpacked, as in the install steps.";

function render(res) {
  if (!res || res.error) {
    msgEl.textContent = "Error: " + (res && res.error ? res.error : "no response");
  } else {
    msgEl.textContent = "";
    for (const k of Object.keys(buttons)) buttons[k].setAttribute("aria-checked", String(!!res[k]));
  }
  for (const b of Object.values(buttons)) b.disabled = false;
}

async function send(msg) {
  try { return await chrome.runtime.sendMessage(msg); }
  catch (e) { return { error: String(e.message || e) }; }
}

// The popup is opened from the toolbar, so "this page" is the active tab.
// A ?tab=ID address overrides that, which lets the popup be opened in a tab for testing.
async function currentTabId() {
  const forced = new URLSearchParams(location.search).get("tab");
  if (forced) return Number(forced);
  try {
    const [t] = await chrome.tabs.query({ active: true, currentWindow: true });
    return t ? t.id : -1;
  } catch (e) { return -1; }
}

function renderStats(s) {
  if (!s || s.error) return;
  document.getElementById("adsPage").textContent = nf.format(s.ads);
  document.getElementById("trkPage").textContent = nf.format(s.trackers);
  document.getElementById("adsTotal").textContent = nf.format(s.totals.ads);
  document.getElementById("trkTotal").textContent = nf.format(s.totals.trackers);
  noteEl.textContent = s.counting ? NOTE : NO_COUNT;
}

async function refreshStats() {
  renderStats(await send({ type: "stats", tabId: await currentTabId() }));
}

for (const [feature, btn] of Object.entries(buttons)) {
  btn.addEventListener("click", async () => {
    const next = btn.getAttribute("aria-checked") !== "true";
    for (const b of Object.values(buttons)) b.disabled = true;
    render(await send({ type: "set", feature, value: next }));
  });
}

// Two clicks within 3 seconds to clear the all-time totals
let armed = null;
resetBtn.addEventListener("click", async () => {
  if (!armed) {
    resetBtn.textContent = "Click again to confirm";
    armed = setTimeout(() => { armed = null; resetBtn.textContent = "Reset totals"; }, 3000);
    return;
  }
  clearTimeout(armed); armed = null;
  resetBtn.textContent = "Reset totals";
  renderStats(await send({ type: "reset-totals", tabId: await currentTabId() }));
});

send({ type: "get" }).then(render);
refreshStats();
setInterval(refreshStats, 1000);
