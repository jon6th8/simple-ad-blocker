// Twitch stitches ads into the video stream itself, so they can't be fully
// blocked from the network. This mutes and hides the player while an ad runs.
const AD_SELECTORS = [
  '[data-a-target="video-ad-label"]',
  '[data-a-target="video-ad-countdown"]',
  '[data-test-selector="ad-banner-default-text"]'
].join(",");

let mutedByUs = false;
let previousMuted = false;

function checkTwitchAd() {
  const video = document.querySelector("video");
  if (!video) return;
  const adPlaying = !!document.querySelector(AD_SELECTORS);

  if (adPlaying && !mutedByUs) {
    previousMuted = video.muted;
    video.muted = true;
    video.style.visibility = "hidden";
    mutedByUs = true;
  } else if (!adPlaying && mutedByUs) {
    video.muted = previousMuted;
    video.style.visibility = "";
    mutedByUs = false;
  }
}

setInterval(checkTwitchAd, 300);
