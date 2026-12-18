// === CUSTOMIZE YOUR LETTER HERE ===
const BIRTHDAY_LETTER = `Happy birthday, bestie.

I still smile thinking about when we first met and you asked, “What are we?” That question led us somewhere I treasure: first best friends, then lovers. Getting to love my best friend is a kind of luck I will never take for granted.

Thank you for the late-night talks, the laughter, the inside jokes, and every time you stood beside me. I carry those moments with me, and I never take your friendship for granted.

When you forget how much you matter, come back to this: you are loved, you are enough exactly as you are, and I will always be in your corner. May this next year return to you the joy you give everyone around you.

I am so lucky I get to call you my best friend.`;

// Target Unlock Date: December 23, 2026 at 00:00:00
const UNLOCK_DATE = new Date("2026-12-23T00:00:00").getTime();

// === 1. PARTICLE HEART SPLASH ANIMATION ===
const heartCanvas = document.getElementById("heartCanvas");
const ctx = heartCanvas.getContext("2d");
heartCanvas.width = window.innerWidth;
heartCanvas.height = window.innerHeight * 0.7;

const particles = [];
const totalParticles = 220;
const colors = ["#E5A93C", "#D95D39", "#A92934", "#F7EFE5"];
const heartAnimationStartedAt = performance.now();
const heartFormationDuration = 2600;
const splashFadeStart = 6500;
const splashDuration = 7400;
const splashLoader = document.querySelector(".splash-loader");
const splashProgress = document.getElementById("splash-progress");
const heartProgress = document.getElementById("heart-progress");
const splashCaption = document.getElementById("splash-caption");
const splashScreen = document.getElementById("splash-screen");
const loadingMessages = [
  { at: 0, text: "Gathering a little Venetian magic" },
  { at: 1700, text: "For every laugh that made an ordinary day brighter" },
  { at: 3400, text: "For the late-night talks I still carry with me" },
  { at: 5000, text: "For the friend I will always be grateful for" }
];
const orbitingSparks = Array.from({ length: 18 }, () => ({
  angle: Math.random() * Math.PI * 2,
  radius: Math.min(heartCanvas.width, heartCanvas.height) * (0.48 + Math.random() * 0.18),
  speed: 0.25 + Math.random() * 0.45,
  size: 1 + Math.random() * 1.8,
  color: colors[Math.floor(Math.random() * colors.length)],
  lastX: null,
  lastY: null
}));
const formationBurst = Array.from({ length: 42 }, () => ({
  angle: Math.random() * Math.PI * 2,
  start: 0.34 + Math.random() * 0.1,
  reach: 0.08 + Math.random() * 0.22,
  tail: 4 + Math.random() * 11,
  size: 0.7 + Math.random() * 1.5,
  color: colors[Math.floor(Math.random() * colors.length)]
}));
let lastProgressValue = -1;
let lastLoadingMessage = -1;
let splashStartedFading = false;
let heartAnimationFrame = null;

function stopHeartAnimation() {
  if (heartAnimationFrame !== null) {
    cancelAnimationFrame(heartAnimationFrame);
    heartAnimationFrame = null;
  }
}

for (let i = 0; i < totalParticles; i++) {
  const t = (Math.PI * 2 * i) / totalParticles;
  const scale = Math.min(heartCanvas.width, heartCanvas.height) / 38;
  const hx = 16 * Math.pow(Math.sin(t), 3);
  const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));

  particles.push({
    x: Math.random() * heartCanvas.width,
    y: Math.random() * heartCanvas.height,
    tx: heartCanvas.width / 2 + hx * scale,
    ty: heartCanvas.height / 2 + hy * scale,
    size: Math.random() * 3 + 2,
    color: colors[Math.floor(Math.random() * colors.length)]
  });
}

function animateHeart() {
  const elapsed = performance.now() - heartAnimationStartedAt;
  const formation = Math.min(1, elapsed / heartFormationDuration);
  const pulseAge = Math.max(0, elapsed - heartFormationDuration);
  const pulsePhase = pulseAge % 1250;
  const firstBeat = Math.exp(-Math.pow((pulsePhase - 135) / 70, 2)) * 0.065;
  const secondBeat = Math.exp(-Math.pow((pulsePhase - 345) / 92, 2)) * 0.04;
  const heartbeat = 1 + (firstBeat + secondBeat) * formation;
  const heartScale = 1 + (heartbeat - 1);
  const fade = elapsed < splashFadeStart
    ? 1
    : Math.max(0, 1 - (elapsed - splashFadeStart) / (splashDuration - splashFadeStart));
  const centerX = heartCanvas.width / 2;
  const centerY = heartCanvas.height / 2;
  const minDimension = Math.min(heartCanvas.width, heartCanvas.height);
  const atmosphereProgress = Math.min(1, Math.max(0, (elapsed - heartFormationDuration) / (splashFadeStart - heartFormationDuration)));
  const progressValue = Math.min(100, Math.floor(formation * 70 + atmosphereProgress * 30));
  let loadingMessageIndex = 0;
  for (let i = 1; i < loadingMessages.length; i++) {
    if (elapsed >= loadingMessages[i].at) loadingMessageIndex = i;
  }

  if (progressValue !== lastProgressValue) {
    lastProgressValue = progressValue;
    splashProgress.setAttribute("aria-valuenow", String(progressValue));
    heartProgress.style.width = `${progressValue}%`;
  }
  if (loadingMessageIndex !== lastLoadingMessage) {
    lastLoadingMessage = loadingMessageIndex;
    splashCaption.classList.add("changing");
    window.setTimeout(() => {
      splashCaption.textContent = loadingMessages[loadingMessageIndex].text;
      splashCaption.classList.remove("changing");
    }, 170);
  }
  splashLoader.style.opacity = String(fade);
  if (elapsed >= splashFadeStart && !splashStartedFading) {
    splashStartedFading = true;
    splashScreen.classList.add("fading");
  }

  ctx.clearRect(0, 0, heartCanvas.width, heartCanvas.height);
  ctx.globalAlpha = fade;
  const halo = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, minDimension * 0.72);
  halo.addColorStop(0, `rgba(229, 169, 60, ${0.14 * formation * heartbeat})`);
  halo.addColorStop(0.42, `rgba(217, 93, 57, ${0.075 * formation})`);
  halo.addColorStop(1, "rgba(5, 5, 7, 0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, heartCanvas.width, heartCanvas.height);

  if (elapsed >= heartFormationDuration) {
    for (let ringIndex = 0; ringIndex < 2; ringIndex++) {
      const ringPhase = ((pulseAge + ringIndex * 700) % 1500) / 1500;
      ctx.globalAlpha = fade * (1 - ringPhase) * 0.15;
      ctx.beginPath();
      ctx.ellipse(centerX, centerY, minDimension * (0.43 + ringPhase * 0.2), minDimension * (0.43 + ringPhase * 0.2), 0, 0, Math.PI * 2);
      ctx.strokeStyle = ringIndex === 0 ? "#E5A93C" : "#D95D39";
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    const burstProgress = Math.min(1, pulseAge / 850);
    if (burstProgress < 1) {
      const burstEase = 1 - Math.pow(1 - burstProgress, 2);
      formationBurst.forEach(spark => {
        const distance = minDimension * (spark.start + spark.reach * burstEase);
        const x = centerX + Math.cos(spark.angle) * distance;
        const y = centerY + Math.sin(spark.angle) * distance;

        ctx.globalAlpha = fade * (1 - burstProgress) * 0.85;
        ctx.strokeStyle = spark.color;
        ctx.lineWidth = spark.size;
        ctx.shadowColor = spark.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(x - Math.cos(spark.angle) * spark.tail, y - Math.sin(spark.angle) * spark.tail);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y, spark.size, 0, Math.PI * 2);
        ctx.fillStyle = spark.color;
        ctx.fill();
      });
    }
  }

  ctx.globalAlpha = fade;
  particles.forEach(p => {
    const targetX = centerX + (p.tx - centerX) * heartScale;
    const targetY = centerY + (p.ty - centerY) * heartScale;
    p.x += (targetX - p.x) * 0.06;
    p.y += (targetY - p.y) * 0.06;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * heartbeat, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = (4 + 10 * formation) * heartbeat;
    ctx.fill();
  });

  if (formation > 0) {
    ctx.globalAlpha = fade * formation * 0.3;
    ctx.beginPath();
    ctx.moveTo(particles[0].x, particles[0].y);
    for (let i = 1; i < particles.length; i++) {
      ctx.lineTo(particles[i].x, particles[i].y);
    }
    ctx.closePath();
    const liquidGold = ctx.createLinearGradient(0, 0, heartCanvas.width, heartCanvas.height);
    liquidGold.addColorStop(0, "#E5A93C");
    liquidGold.addColorStop(0.5, "#F7EFE5");
    liquidGold.addColorStop(1, "#D95D39");
    ctx.strokeStyle = liquidGold;
    ctx.lineWidth = 1.4;
    ctx.shadowColor = "#E5A93C";
    ctx.shadowBlur = 18;
    ctx.stroke();

    if (elapsed >= heartFormationDuration) {
      const sweepHead = Math.floor(elapsed * 0.14) % particles.length;
      for (let offset = 0; offset < 9; offset++) {
        const particle = particles[(sweepHead - offset + particles.length) % particles.length];
        ctx.globalAlpha = fade * (1 - offset / 9) * 0.9;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, 1.8 + (8 - offset) * 0.28, 0, Math.PI * 2);
        ctx.fillStyle = offset < 2 ? "#F7EFE5" : "#E5A93C";
        ctx.shadowColor = "#E5A93C";
        ctx.shadowBlur = 20;
        ctx.fill();
      }
    }
  }

  if (elapsed >= heartFormationDuration) {
    orbitingSparks.forEach(spark => {
      const angle = spark.angle + elapsed * 0.00022 * spark.speed;
      const x = centerX + Math.cos(angle) * spark.radius;
      const y = centerY + Math.sin(angle) * spark.radius * 0.66;
      const twinkle = 0.35 + (Math.sin(elapsed / 170 + spark.angle) + 1) * 0.3;

      ctx.globalAlpha = fade * formation * twinkle;
      ctx.strokeStyle = spark.color;
      ctx.lineWidth = spark.size * 0.55;
      ctx.shadowColor = spark.color;
      ctx.shadowBlur = 12;

      if (spark.lastX !== null && spark.lastY !== null) {
        ctx.beginPath();
        ctx.moveTo(spark.lastX, spark.lastY);
        ctx.lineTo(x, y);
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.moveTo(x - spark.size * 2.2, y);
      ctx.lineTo(x + spark.size * 2.2, y);
      ctx.moveTo(x, y - spark.size * 2.2);
      ctx.lineTo(x, y + spark.size * 2.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, spark.size, 0, Math.PI * 2);
      ctx.fillStyle = spark.color;
      ctx.fill();

      spark.lastX = x;
      spark.lastY = y;
    });
  }

  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
  if (elapsed < splashDuration) {
    heartAnimationFrame = requestAnimationFrame(animateHeart);
  } else {
    stopHeartAnimation();
  }
}
animateHeart();

// Transition from Splash to Lock Screen after the cinematic reveal.
setTimeout(() => {
  stopHeartAnimation();
  splashScreen.classList.remove("active", "fading");
  document.getElementById("lock-screen").classList.add("active");
}, splashDuration);

// === 2. DECEMBER 23 COUNTDOWN & HIDDEN BYPASSES ===
let isUnlocked = false;
let bypassTaps = 0;

const unlockBtn = document.getElementById("unlock-btn");
const lockIcon = document.getElementById("lock-icon");
const lockCard = document.getElementById("lock-card");

function enableUnlock() {
  if (isUnlocked) return;
  isUnlocked = true;
  lockIcon.textContent = "🔓";
  unlockBtn.setAttribute("aria-disabled", "false");
  unlockBtn.classList.remove("locked");
  unlockBtn.textContent = "Open Your Gift ✨";
}

function updateCountdown() {
  const now = Date.now();
  const diff = UNLOCK_DATE - now;

  if (diff <= 0) {
    document.getElementById("days").textContent = "00";
    document.getElementById("hours").textContent = "00";
    document.getElementById("minutes").textContent = "00";
    document.getElementById("seconds").textContent = "00";
    enableUnlock();
    return;
  }

  const d = Math.floor(diff / (1000 * 60 * 60 * 24));
  const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const m = Math.floor((diff / 1000 / 60) % 60);
  const s = Math.floor((diff / 1000) % 60);

  document.getElementById("days").textContent = String(d).padStart(2, "0");
  document.getElementById("hours").textContent = String(h).padStart(2, "0");
  document.getElementById("minutes").textContent = String(m).padStart(2, "0");
  document.getElementById("seconds").textContent = String(s).padStart(2, "0");
}
setInterval(updateCountdown, 1000);
updateCountdown();

unlockBtn.addEventListener("click", () => {
  if (!isUnlocked) {
    lockCard.classList.remove("shake");
    void lockCard.offsetWidth;
    lockCard.classList.add("shake");
    lockCard.addEventListener("animationend", () => lockCard.classList.remove("shake"), { once: true });
    return;
  }
  document.getElementById("lock-screen").classList.remove("active");
  document.getElementById("main-app").classList.add("active");
  requestAnimationFrame(initializeScratchCard);
});

const developerPanel = document.getElementById("developer-panel");
let lastFocusedElement;

function openDeveloperPanel() {
  lastFocusedElement = document.activeElement;
  developerPanel.classList.add("active");
  developerPanel.setAttribute("aria-hidden", "false");
  document.getElementById("preview-page-btn").focus();
}

function closeDeveloperPanel() {
  developerPanel.classList.remove("active");
  developerPanel.setAttribute("aria-hidden", "true");
  if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
    lastFocusedElement.focus();
  }
}

lockCard.addEventListener("click", () => {
  if (isUnlocked) return;
  bypassTaps++;
  if (bypassTaps >= 5) enableUnlock();
});

document.addEventListener("keydown", event => {
  if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === "d") {
    event.preventDefault();
    openDeveloperPanel();
  }

  if (event.key === "Escape") {
    closeLightbox();
    if (giftConfirmDialog.classList.contains("active")) closeGiftConfirmation();
    if (developerPanel.classList.contains("active")) closeDeveloperPanel();
    if (wishDialog.classList.contains("active")) closeWishDialog();
  }
});

document.getElementById("preview-page-btn").addEventListener("click", () => {
  isUnlocked = true;
  lockIcon.textContent = "🔓";
  unlockBtn.setAttribute("aria-disabled", "false");
  unlockBtn.classList.remove("locked");
  unlockBtn.textContent = "Open Your Gift ✨";
  stopHeartAnimation();
  document.getElementById("splash-screen").classList.remove("active");
  document.getElementById("lock-screen").classList.remove("active");
  document.getElementById("main-app").classList.add("active");
  requestAnimationFrame(initializeScratchCard);
  closeDeveloperPanel();
});

document.getElementById("preview-lock-btn").addEventListener("click", () => {
  turnAmbientOff();
  isUnlocked = false;
  lockIcon.textContent = "🔒";
  unlockBtn.setAttribute("aria-disabled", "true");
  unlockBtn.classList.add("locked");
  unlockBtn.textContent = "Opens December 23";
  updateCountdown();
  stopHeartAnimation();
  document.getElementById("splash-screen").classList.remove("active");
  document.getElementById("main-app").classList.remove("active");
  document.getElementById("lock-screen").classList.add("active");
  closeDeveloperPanel();
});

document.getElementById("close-developer-btn").addEventListener("click", closeDeveloperPanel);

const wishDialog = document.getElementById("wish-dialog");
const wishButton = document.getElementById("wish-btn");
const wishText = document.getElementById("wish-text");
const wishStatus = document.getElementById("wish-status");

function openWishDialog() {
  wishStatus.textContent = "";
  wishDialog.classList.add("active");
  wishDialog.setAttribute("aria-hidden", "false");
  wishText.focus();
}

function closeWishDialog() {
  wishDialog.classList.remove("active");
  wishDialog.setAttribute("aria-hidden", "true");
  wishButton.focus();
}

wishButton.addEventListener("click", openWishDialog);
document.getElementById("wish-close").addEventListener("click", closeWishDialog);
wishDialog.addEventListener("click", event => {
  if (event.target === wishDialog) closeWishDialog();
});

document.getElementById("wish-form").addEventListener("submit", event => {
  event.preventDefault();
  releaseBirthdayLanterns(wishStatus);
  wishText.value = "";
});

const ambientToggle = document.getElementById("ambient-toggle");
const ambientStatus = document.getElementById("ambient-status");
const ambientAudio = document.getElementById("ambient-audio");
let ambientEnabled = false;
let audioUnavailable = false;

function updateMusicButton(playing) {
  ambientEnabled = playing;
  ambientToggle.classList.toggle("is-playing", playing);
  ambientToggle.setAttribute("aria-pressed", String(playing));
  ambientToggle.setAttribute("aria-label", `Turn music ${playing ? "off" : "on"}`);
  if (!audioUnavailable) {
    ambientStatus.textContent = `Venetian music ${playing ? "playing" : "paused"}.`;
  }
}

function markAudioUnavailable() {
  audioUnavailable = true;
  ambientToggle.disabled = true;
  ambientToggle.classList.remove("is-playing");
  ambientToggle.setAttribute("aria-pressed", "false");
  ambientToggle.setAttribute("aria-label", "Venetian music is unavailable");
  ambientToggle.title = "Add music/venice.mp3 to enable music";
  ambientStatus.textContent = "Music file missing. Add music/venice.mp3 to enable the toggle.";
}

function turnAmbientOff() {
  ambientAudio.pause();
  updateMusicButton(false);
}

ambientAudio.addEventListener("error", markAudioUnavailable);
ambientAudio.addEventListener("playing", () => updateMusicButton(true));
ambientAudio.addEventListener("pause", () => {
  if (!audioUnavailable) updateMusicButton(false);
});

ambientToggle.addEventListener("click", async () => {
  if (audioUnavailable) return;
  if (ambientEnabled) {
    turnAmbientOff();
    return;
  }

  ambientToggle.disabled = true;
  ambientStatus.textContent = "Loading Venetian music...";
  try {
    await ambientAudio.play();
  } catch (error) {
    if (ambientAudio.error || error.name === "NotSupportedError") {
      markAudioUnavailable();
    } else {
      ambientStatus.textContent = "Music could not start. Tap the music button to try again.";
    }
  } finally {
    if (!audioUnavailable) ambientToggle.disabled = false;
  }
});

function showPhotoPlaceholder(image) {
  image.hidden = true;
  image.parentElement.classList.add("photo-placeholder");
}

document.querySelectorAll(".spotlight-card img, .polaroid img").forEach(image => {
  image.addEventListener("error", () => showPhotoPlaceholder(image), { once: true });
  if (image.complete && image.naturalWidth === 0) {
    showPhotoPlaceholder(image);
  }
});

const galleryFilm = document.getElementById("gallery-film");
const galleryFilmFallback = document.getElementById("gallery-film-fallback");
const galleryFilmFallbackDetail = document.getElementById("gallery-film-fallback-detail");
const galleryFilmPlay = document.getElementById("gallery-film-play");
const galleryFilmStatus = document.getElementById("gallery-film-status");
let galleryFilmUnavailable = false;
let galleryFilmFallbackTimer;
galleryFilm.muted = true;
galleryFilm.defaultMuted = true;

function showGalleryFilmFallback() {
  window.clearTimeout(galleryFilmFallbackTimer);
  galleryFilmUnavailable = true;
  galleryFilm.hidden = true;
  galleryFilmFallback.hidden = false;
  galleryFilmPlay.hidden = true;
  if (window.location.protocol === "file:") {
    galleryFilmFallbackDetail.textContent = "Open this page through localhost or HTTPS to play the video.";
    galleryFilmStatus.textContent = "Open this page through localhost or HTTPS to play the video.";
  } else {
    galleryFilmFallbackDetail.textContent = "Check videos/our-story.mp4.mp4 and try again.";
    galleryFilmStatus.textContent = "Video unavailable. Check videos/our-story.mp4.mp4.";
  }
}

function startGalleryFilm() {
  if (galleryFilmUnavailable) return;
  galleryFilm.muted = true;
  galleryFilm.play().catch(error => {
    if (error.name === "NotAllowedError") {
      galleryFilm.hidden = false;
      galleryFilmFallback.hidden = true;
      galleryFilmPlay.hidden = false;
      galleryFilmStatus.textContent = "Autoplay was blocked. Tap Play silently to start the video.";
    } else if (error.name !== "AbortError") {
      showGalleryFilmFallback();
    }
  });
  window.clearTimeout(galleryFilmFallbackTimer);
  galleryFilmFallbackTimer = window.setTimeout(() => {
    if (galleryFilm.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
      showGalleryFilmFallback();
    }
  }, 1500);
}

galleryFilm.addEventListener("loadeddata", () => {
  window.clearTimeout(galleryFilmFallbackTimer);
  galleryFilm.hidden = false;
  galleryFilmFallback.hidden = true;
});
galleryFilm.addEventListener("error", showGalleryFilmFallback);
galleryFilm.querySelector("source").addEventListener("error", showGalleryFilmFallback);
galleryFilm.addEventListener("playing", () => {
  window.clearTimeout(galleryFilmFallbackTimer);
  galleryFilmPlay.hidden = true;
  galleryFilmStatus.textContent = "Birthday video playing silently.";
});
galleryFilmPlay.addEventListener("click", startGalleryFilm);

const GIFT_COLLECTIONS = [
  {
    id: "outfits",
    title: "Outfits",
    buttonText: "View on Model",
    items: Array.from({ length: 4 }, (_, index) => {
      const number = index + 1;
      return { id: `outfit${number}`, name: `Outfit ${number}` };
    })
  },
  {
    id: "heels",
    title: "Heels",
    buttonText: "View 360",
    items: [{ id: "heels1", name: "Heels 1" }]
  },
  {
    id: "handbags",
    title: "Handbags",
    buttonText: "View 360",
    items: [{ id: "handbag1", name: "Handbag 1" }]
  }
];

const GIFT_WHATSAPP_NUMBER = "263776118517";
const giftCollections = document.getElementById("gift-collections");
const giftGridStatus = document.getElementById("gift-grid-status");
const giftViewer = document.getElementById("gift-viewer");
const giftViewerTitle = document.getElementById("gift-viewer-title");
const giftViewerBack = document.getElementById("gift-viewer-back");
const giftViewerPlay = document.getElementById("gift-viewer-play");
const giftViewerChoose = document.getElementById("gift-viewer-choose");
const giftViewerStatus = document.getElementById("gift-viewer-status");
const giftVideoStage = document.getElementById("gift-video-stage");
const giftViewerVideo = document.getElementById("gift-viewer-video");
let giftViewerRequest = 0;
let giftViewerReturnFocus;
let currentGiftChoice;
let giftPointerDragging = false;
let giftPointerStartX = 0;

function renderGiftCollections() {
  GIFT_COLLECTIONS.forEach(collection => {
    const section = document.createElement("section");
    const headingId = `${collection.id}-heading`;
    section.className = "gift-collection";
    section.setAttribute("aria-labelledby", headingId);

    const heading = document.createElement("h3");
    heading.className = "gift-section-title";
    heading.id = headingId;
    heading.textContent = collection.title;

    const grid = document.createElement("div");
    grid.className = "outfit-grid";
    grid.setAttribute("aria-label", collection.title);

    collection.items.forEach(item => {
      const card = document.createElement("article");
      card.className = "outfit-card";

      const image = document.createElement("img");
      image.src = `outfits/${item.id}.jpg`;
      image.alt = item.name;
      image.loading = "lazy";
      image.decoding = "async";
      image.addEventListener("error", () => {
        giftGridStatus.textContent = `Could not load ${item.id}.jpg.`;
        if (giftViewer.hidden) giftGridStatus.hidden = false;
      }, { once: true });

      const name = document.createElement("h4");
      name.className = "outfit-card-name";
      name.textContent = item.name;

      const viewButton = document.createElement("button");
      viewButton.className = "sunset-btn outfit-view-button";
      viewButton.type = "button";
      viewButton.textContent = collection.buttonText;
      viewButton.addEventListener("click", () => openGiftViewer(collection, item, viewButton));

      card.append(image, name, viewButton);
      grid.append(card);
    });

    section.append(heading, grid);
    giftCollections.append(section);
  });
}

function openGiftViewer(collection, item, returnFocus) {
  giftViewerReturnFocus = returnFocus;
  currentGiftChoice = { collection, item };
  giftCollections.hidden = true;
  giftGridStatus.hidden = true;
  giftViewer.hidden = false;
  giftViewerTitle.textContent = `${collection.title} · ${item.name}`;
  giftViewerStatus.textContent = "";
  giftViewerStatus.hidden = true;
  giftViewerPlay.hidden = true;
  giftViewerBack.focus();

  const request = ++giftViewerRequest;
  const videoSources = [
    `outfits/${item.id}.mp4.mp4`,
    `outfits/${item.id}.mp4`
  ];
  let sourceIndex = 0;

  giftViewerVideo.pause();
  giftViewerVideo.muted = true;
  giftViewerVideo.defaultMuted = true;
  giftViewerVideo.loop = true;
  giftViewerVideo.playsInline = true;
  giftViewerVideo.autoplay = true;
  giftViewerVideo.onerror = () => {
    if (request !== giftViewerRequest) return;
    sourceIndex += 1;
    if (sourceIndex < videoSources.length) {
      giftViewerVideo.src = videoSources[sourceIndex];
      return;
    }
    const deliveryHint = window.location.protocol === "file:"
      ? " Open this page through localhost or HTTPS to play the video."
      : " Check that its matching MP4 is in the outfits folder.";
    giftViewerStatus.textContent = `Could not load the video for ${item.name}.${deliveryHint}`;
    giftViewerStatus.hidden = false;
  };
  giftViewerVideo.onloadeddata = () => {
    if (request !== giftViewerRequest) return;
    startGiftVideo(request);
  };
  giftViewerVideo.src = videoSources[sourceIndex];
}

function startGiftVideo(request) {
  giftViewerVideo.play().then(() => {
    if (request !== giftViewerRequest) return;
    giftViewerPlay.hidden = true;
    giftViewerStatus.textContent = "";
    giftViewerStatus.hidden = true;
  }).catch(error => {
    if (request !== giftViewerRequest || error.name === "AbortError") return;
    giftViewerPlay.hidden = false;
    giftViewerStatus.textContent = "Autoplay was blocked. Tap Play silently to start the 360 view.";
    giftViewerStatus.hidden = false;
  });
}

function closeGiftViewer() {
  if (giftViewer.hidden) return;
  giftViewerRequest += 1;
  giftPointerDragging = false;
  giftViewerVideo.pause();
  giftViewerVideo.removeAttribute("src");
  giftViewerVideo.load();
  giftViewerVideo.onerror = null;
  giftViewerVideo.onloadeddata = null;
  giftViewer.hidden = true;
  giftCollections.hidden = false;
  giftGridStatus.hidden = !giftGridStatus.textContent;
  giftViewerStatus.textContent = "";
  giftViewerStatus.hidden = true;
  currentGiftChoice = null;
  if (giftViewerReturnFocus && giftViewerReturnFocus.isConnected) giftViewerReturnFocus.focus();
}

function seekGiftVideo(deltaX) {
  const duration = giftViewerVideo.duration;
  if (!Number.isFinite(duration) || duration <= 0 || !giftVideoStage.clientWidth) return;
  const cycleDelta = deltaX / giftVideoStage.clientWidth * duration;
  giftViewerVideo.currentTime = ((giftViewerVideo.currentTime + cycleDelta) % duration + duration) % duration;
}

giftViewerBack.addEventListener("click", closeGiftViewer);
giftViewerPlay.addEventListener("click", () => startGiftVideo(giftViewerRequest));
giftViewerChoose.addEventListener("click", () => {
  const { collection, item } = currentGiftChoice;
  const message = `Hi Munashe, I choose ${item.name} from the ${collection.title} collection as my gift.`;
  const url = `https://wa.me/${GIFT_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
});
giftVideoStage.addEventListener("pointerdown", event => {
  if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
  giftPointerDragging = true;
  giftPointerStartX = event.clientX;
  giftViewerVideo.pause();
  giftVideoStage.setPointerCapture(event.pointerId);
  event.preventDefault();
});
giftVideoStage.addEventListener("pointermove", event => {
  if (!giftPointerDragging) return;
  const deltaX = event.clientX - giftPointerStartX;
  giftPointerStartX = event.clientX;
  seekGiftVideo(deltaX);
});
function finishGiftDrag() {
  if (!giftPointerDragging) return;
  giftPointerDragging = false;
  if (!giftViewer.hidden) startGiftVideo(giftViewerRequest);
}
giftVideoStage.addEventListener("pointerup", finishGiftDrag);
giftVideoStage.addEventListener("pointercancel", finishGiftDrag);
giftVideoStage.addEventListener("keydown", event => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  if (Number.isFinite(giftViewerVideo.duration) && giftViewerVideo.duration > 0) {
    seekGiftVideo((event.key === "ArrowRight" ? 1 : -1) * giftVideoStage.clientWidth / 60);
  }
});

renderGiftCollections();

const lightboxImage = document.getElementById("lightbox-img");
lightboxImage.addEventListener("error", () => {
  showPhotoPlaceholder(lightboxImage);
});

const scratchCanvas = document.getElementById("scratch-canvas");
const scratchContext = scratchCanvas.getContext("2d", { willReadFrequently: true });
const scratchStatus = document.getElementById("scratch-status");
const scratchRevealButton = document.getElementById("scratch-reveal-btn");
let scratchRevealed = false;
let scratching = false;
let scratchLastPoint = null;
let scratchMoveCount = 0;

function drawScratchFoil() {
  const bounds = scratchCanvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;

  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  scratchCanvas.width = Math.round(bounds.width * ratio);
  scratchCanvas.height = Math.round(bounds.height * ratio);
  scratchContext.setTransform(ratio, 0, 0, ratio, 0, 0);

  const foil = scratchContext.createLinearGradient(0, 0, bounds.width, bounds.height);
  foil.addColorStop(0, "#8b5d17");
  foil.addColorStop(0.18, "#e5a93c");
  foil.addColorStop(0.32, "#f9e3a0");
  foil.addColorStop(0.48, "#b47b23");
  foil.addColorStop(0.67, "#f2c65d");
  foil.addColorStop(0.83, "#97641c");
  foil.addColorStop(1, "#e8b44a");
  scratchContext.globalCompositeOperation = "source-over";
  scratchContext.clearRect(0, 0, bounds.width, bounds.height);
  scratchContext.fillStyle = foil;
  scratchContext.fillRect(0, 0, bounds.width, bounds.height);

  scratchContext.lineWidth = 1;
  for (let x = -bounds.height; x < bounds.width + bounds.height; x += 5) {
    scratchContext.strokeStyle = x % 3 === 0
      ? "rgba(255, 242, 195, 0.18)"
      : "rgba(74, 43, 9, 0.09)";
    scratchContext.beginPath();
    scratchContext.moveTo(x, 0);
    scratchContext.lineTo(x + bounds.height * 0.55, bounds.height);
    scratchContext.stroke();
  }

  for (let i = 0; i < 180; i++) {
    const x = Math.random() * bounds.width;
    const y = Math.random() * bounds.height;
    scratchContext.fillStyle = i % 2 === 0
      ? "rgba(255, 247, 214, 0.3)"
      : "rgba(80, 48, 12, 0.2)";
    scratchContext.fillRect(x, y, Math.random() * 1.4 + 0.4, Math.random() * 1.4 + 0.4);
  }

  scratchContext.fillStyle = "rgba(45, 29, 10, 0.82)";
  scratchContext.font = "700 11px 'Plus Jakarta Sans', sans-serif";
  scratchContext.textAlign = "center";
  scratchContext.textBaseline = "middle";
  scratchContext.fillText("SCRATCH TO REVEAL", bounds.width / 2, bounds.height / 2);
}

function initializeScratchCard() {
  if (!scratchRevealed) drawScratchFoil();
}

function revealVoucher() {
  if (scratchRevealed) return;
  scratchRevealed = true;
  scratchCanvas.classList.add("scratched");
  scratchCanvas.setAttribute("aria-label", "Birthday voucher revealed");
  scratchStatus.textContent = "Surprise revealed: dinner and gelato, on me!";
  scratchRevealButton.disabled = true;
}

function checkScratchProgress() {
  const pixels = scratchContext.getImageData(0, 0, scratchCanvas.width, scratchCanvas.height).data;
  const stepX = Math.max(1, Math.floor(scratchCanvas.width / 60));
  const stepY = Math.max(1, Math.floor(scratchCanvas.height / 36));
  let cleared = 0;
  let sampled = 0;

  for (let y = 0; y < scratchCanvas.height; y += stepY) {
    for (let x = 0; x < scratchCanvas.width; x += stepX) {
      sampled++;
      if (pixels[(y * scratchCanvas.width + x) * 4 + 3] < 96) cleared++;
    }
  }

  if (cleared / sampled >= 0.38) revealVoucher();
}

function scratchAt(event) {
  const bounds = scratchCanvas.getBoundingClientRect();
  const point = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
  scratchContext.globalCompositeOperation = "destination-out";
  scratchContext.lineWidth = 42;
  scratchContext.lineCap = "round";
  scratchContext.lineJoin = "round";
  scratchContext.strokeStyle = "#000";
  scratchContext.beginPath();
  scratchContext.moveTo(scratchLastPoint ? scratchLastPoint.x : point.x, scratchLastPoint ? scratchLastPoint.y : point.y);
  scratchContext.lineTo(point.x, point.y);
  scratchContext.stroke();
  scratchContext.globalCompositeOperation = "source-over";
  scratchLastPoint = point;

  scratchMoveCount++;
  if (scratchMoveCount % 6 === 0) checkScratchProgress();
}

scratchCanvas.addEventListener("pointerdown", event => {
  if (scratchRevealed) return;
  event.preventDefault();
  scratching = true;
  scratchCanvas.setPointerCapture(event.pointerId);
  scratchAt(event);
});

scratchCanvas.addEventListener("pointermove", event => {
  if (scratching && !scratchRevealed) scratchAt(event);
});

function stopScratching() {
  if (!scratching) return;
  scratching = false;
  scratchLastPoint = null;
  checkScratchProgress();
}

scratchCanvas.addEventListener("pointerup", stopScratching);
scratchCanvas.addEventListener("pointercancel", stopScratching);
scratchRevealButton.addEventListener("click", revealVoucher);

window.addEventListener("resize", () => {
  if (!scratchRevealed) drawScratchFoil();
});

function setPostcardFlipped(postcard, flipped) {
  postcard.classList.toggle("flipped", flipped);
  const front = postcard.querySelector(".postcard-front");
  const back = postcard.querySelector(".postcard-back");
  front.setAttribute("aria-expanded", String(flipped));
  front.setAttribute("aria-hidden", String(flipped));
  front.disabled = flipped;
  back.setAttribute("aria-hidden", String(!flipped));
  back.querySelectorAll("button").forEach(button => {
    button.disabled = !flipped;
  });
}

document.querySelectorAll(".postcard-front").forEach(front => {
  front.addEventListener("click", () => setPostcardFlipped(front.closest(".postcard"), true));
});

document.querySelectorAll(".postcard-turn").forEach(button => {
  button.addEventListener("click", () => setPostcardFlipped(button.closest(".postcard"), false));
});

document.querySelectorAll(".postcard-view").forEach(button => {
  button.addEventListener("click", () => openLightbox(button.dataset.src, button.dataset.caption));
});

// === 3. TAB NAVIGATION ===
function switchTab(tabName, btn) {
  if (tabName !== "gift") closeGiftViewer();
  document.querySelectorAll(".tab-content").forEach(t => t.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach(n => {
    n.classList.remove("active");
    n.removeAttribute("aria-current");
  });

  document.getElementById(`tab-${tabName}`).classList.add("active");
  btn.classList.add("active");
  btn.setAttribute("aria-current", "page");

  if (tabName === "gallery") {
    startGalleryFilm();
  } else {
    window.clearTimeout(galleryFilmFallbackTimer);
    galleryFilm.pause();
    galleryFilmPlay.hidden = true;
  }

  if (tabName === "letter") startTypewriter();
}

// === 4. TYPEWRITER LETTER & MUNASHE SIGNATURE ===
let typingTimer;
function startTypewriter() {
  clearInterval(typingTimer);
  const target = document.getElementById("typewriter-text");
  const sig = document.getElementById("signature");
  target.textContent = "";
  sig.classList.remove("visible");

  let index = 0;
  typingTimer = setInterval(() => {
    target.textContent += BIRTHDAY_LETTER.charAt(index);
    index++;
    if (index >= BIRTHDAY_LETTER.length) {
      clearInterval(typingTimer);
      setTimeout(() => sig.classList.add("visible"), 400);
    }
  }, 27);
}

// === 5. REASONS HEART TOGGLE & GALLERY LIGHTBOX ===
function toggleHeart(btn) {
  btn.classList.toggle("liked");
  const liked = btn.classList.contains("liked");
  btn.textContent = liked ? "♥" : "♡";
  btn.setAttribute("aria-pressed", String(liked));
  btn.setAttribute("aria-label", liked ? "Unlike this reason" : "Like this reason");
}

function openLightbox(src, caption) {
  lightboxImage.hidden = false;
  lightboxImage.parentElement.classList.remove("photo-placeholder");
  lightboxImage.src = src;
  document.getElementById("lightbox-caption").textContent = caption;
  const lightbox = document.getElementById("lightbox");
  lightbox.classList.add("active");
  lightbox.setAttribute("aria-hidden", "false");
}

function closeLightbox() {
  const lightbox = document.getElementById("lightbox");
  lightbox.classList.remove("active");
  lightbox.setAttribute("aria-hidden", "true");
}

// === 6. WISH LANTERNS ===
const lanternLayer = document.getElementById("lantern-layer");
const lanternStatus = document.getElementById("lantern-status");
const lanternWishes = ["Joy", "Success", "Magic", "Adventure"];

function releaseBirthdayLanterns(statusTarget = lanternStatus) {
  if (lanternLayer.childElementCount >= 12) {
    statusTarget.textContent = "Let the first lanterns drift away before releasing more.";
    return;
  }

  statusTarget.textContent = `Released four birthday lanterns: ${lanternWishes.join(", ")}.`;
  lanternWishes.forEach((wish, index) => {
    const lantern = document.createElement("span");
    const flame = document.createElement("span");
    const tag = document.createElement("span");
    const drift = Math.round(Math.random() * 150 - 75);

    lantern.className = "sky-lantern";
    lantern.style.left = `${12 + index * 24 + Math.random() * 6}%`;
    lantern.style.setProperty("--lantern-mid", `${Math.round(drift * 0.45)}px`);
    lantern.style.setProperty("--lantern-end", `${drift}px`);
    lantern.style.setProperty("--lantern-duration", `${7.5 + Math.random() * 2}s`);
    lantern.style.animationDelay = `${index * 0.17}s`;
    flame.className = "lantern-flame";
    flame.textContent = "✦";
    tag.className = "lantern-wish";
    tag.textContent = wish;
    lantern.append(flame, tag);
    lantern.addEventListener("animationend", () => lantern.remove(), { once: true });
    lanternLayer.appendChild(lantern);
  });
}

document.getElementById("lantern-btn").addEventListener("click", () => releaseBirthdayLanterns());

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(error => {
    console.error("Service worker registration failed:", error);
  });
}
