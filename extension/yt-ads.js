const log = (...a) => { try { console.debug("[SAB]", ...a); } catch (e) {} };

let enforcementSeenAt = 0;
let adState = null; // video settings saved while an ad is being skipped

function mainVideo() {
  return document.querySelector("video.html5-main-video");
}

// Remove the "Ad blockers violate YouTube's Terms of Service" popup and resume playback
function removeEnforcement() {
  const msgs = document.querySelectorAll("ytd-enforcement-message-view-model");
  if (!msgs.length) return;

  msgs.forEach((m) => {
    const dialog = m.closest("tp-yt-paper-dialog");
    (dialog || m).remove();
  });
  document.querySelectorAll("tp-yt-iron-overlay-backdrop").forEach((b) => {
    b.classList.remove("opened");
    b.removeAttribute("opened");
    b.style.display = "none";
  });
  if (document.body) document.body.style.removeProperty("overflow");
  document.documentElement.style.removeProperty("overflow");
  document.documentElement.removeAttribute("lock-scrolling");

  const v = mainVideo();
  if (v && v.paused) {
    const p = v.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
  }

  if (!enforcementSeenAt) enforcementSeenAt = Date.now();
  log("removed enforcement popup");
}

// If the popup was removed but the video is still stuck, reload once (max once per minute)
function reloadIfStuck() {
  if (!enforcementSeenAt || Date.now() - enforcementSeenAt < 3000) return;
  const v = mainVideo();
  const stuck = !v || v.paused || v.readyState < 2;
  enforcementSeenAt = 0;
  if (!stuck || location.pathname !== "/watch") return;

  try {
    const last = Number(sessionStorage.getItem("sab_reload") || 0);
    if (Date.now() - last > 60000) {
      sessionStorage.setItem("sab_reload", String(Date.now()));
      log("video stuck after enforcement, reloading");
      location.reload();
    }
  } catch (e) {}
}

function skipAds() {
  const player = document.querySelector(".html5-video-player");
  if (!player) return;

  document.querySelectorAll(".ytp-ad-overlay-close-button").forEach((b) => b.click());

  const video = player.querySelector("video.html5-main-video");
  const adShowing = player.classList.contains("ad-showing");

  if (!adShowing) {
    // Ad is over: put the player back exactly how the user had it
    if (adState && video) {
      video.playbackRate = adState.rate;
      video.muted = adState.muted;
    }
    adState = null;
    return;
  }

  if (video) {
    if (!adState) {
      adState = {
        rate: video.playbackRate >= 16 ? 1 : video.playbackRate,
        muted: video.muted
      };
    }
    video.muted = true;
    video.playbackRate = 16;
    if (isFinite(video.duration) && video.duration > 0) video.currentTime = video.duration;
  }
  document.querySelectorAll(
    ".ytp-skip-ad-button, .ytp-ad-skip-button, .ytp-ad-skip-button-modern, .ytp-ad-skip-button-container button"
  ).forEach((b) => b.click());
}

setInterval(() => {
  removeEnforcement();
  reloadIfStuck();
  skipAds();
}, 250);
