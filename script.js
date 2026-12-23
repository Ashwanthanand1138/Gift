/* =========================================================================
   STATE, PERSISTENCE & AUDIO
   ========================================================================= */
const STORAGE_KEY = "sathana_20th_birthday_state_v1";

function loadBakedState() {
  const el = document.getElementById("BAKED_STATE");
  if (!el) return {};
  try {
    return JSON.parse(el.textContent || "{}");
  } catch (err) {
    console.error("Failed to parse BAKED_STATE:", err);
    return {};
  }
}

const DEFAULT_STATE = {
  heading: "Happy 20th birthday my dear best friend sathana",
  badge: "20 & Shining ✨",
  poem: "Your heart is pure and always true,\nAnd there’s so much kindness in all that you do. ❤️\nHappy Birthday Paithiyaaa ❤️",
  secretPassword: "pillow&blanket",
  secretLetter: "My Everything ❤️\n\nHey babe, you mean the world to me,\nMy happiest place is where you can be.",
  wish: "Heyy venna!\nAge 20, still I can't believe it 😅!\nDon't overthink things or people that aren't even worth worrying about. Just let them go ❤️✨\nAnd finally learn to cross the road quickly, girl 😂",
  gift3Note: "I’m Nobita, always teasing you for fun,\nYou’re my Doraemon, my favorite one. 💙",
  letter: "My Dear Mental❤️\n\nThank you for every laugh, every honest talk, and every memory that made life brighter. Turning 20 is such a wonderful milestone!",
  finalQuestion: "Do you like this gift?",
  soundEnabled: true,
  photos: [null, null, null, null, null, null], // Slots 0..5 -> Photos 1..6
  videos: [null, null]                        // Slots 0..1 -> Videos 1..2
};

let state = { ...DEFAULT_STATE, ...loadBakedState() };

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state = {
        ...state,
        ...parsed,
        photos: Array.isArray(parsed.photos) ? parsed.photos : state.photos,
        videos: Array.isArray(parsed.videos) ? parsed.videos : state.videos
      };
    }
  } catch (e) {
    console.warn("LocalStorage read failed:", e);
  }
}
state.wish = DEFAULT_STATE.wish;
saveState();

function saveState(updateStatus = true) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    if (updateStatus) {
      const el = document.getElementById("storageUsageText");
      if (el) el.textContent = "Saved";
    }
  } catch (e) {
    if (updateStatus) {
      const el = document.getElementById("storageUsageText");
      if (el) el.textContent = "Large media (in memory)";
    }
  }
}

function playTone(freq = 523.25, duration = 0.14, type = "sine") {
  if (!state.soundEnabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (_) {}
}

/* =========================================================================
   SCENE NAVIGATION
   ========================================================================= */
let currentScene = 1;
const sceneHistory = [1];

function showScene(sceneNum, pushHistory = true) {
  document.querySelectorAll(".scene").forEach((s) => s.classList.remove("active"));
  const target = document.getElementById(`scene${sceneNum}`);
  if (target) target.classList.add("active");

  if (pushHistory && currentScene !== sceneNum) {
    sceneHistory.push(sceneNum);
  }
  currentScene = sceneNum;

  const backBtn = document.getElementById("backBtn");
  if (backBtn) {
    backBtn.classList.toggle("hidden-scene1", currentScene === 1);
  }
  playTone(587.33, 0.09);
}

document.getElementById("backBtn").addEventListener("click", () => {
  if (sceneHistory.length > 1) {
    sceneHistory.pop();
    const prev = sceneHistory[sceneHistory.length - 1];
    showScene(prev, false);
  } else if (currentScene > 1) {
    showScene(currentScene - 1, false);
  }
});

document.getElementById("toGiftsBtn").addEventListener("click", () => showScene(3));
document.getElementById("toScratchLetterBtn").addEventListener("click", () => {
  showScene(4);
  initScratchCanvas();
});
document.getElementById("toFinalQuestionBtn").addEventListener("click", () => showScene(5));
document.getElementById("replayAllBtn").addEventListener("click", () => {
  document.getElementById("celebrationBox").classList.remove("active");
  document.getElementById("finalQuestionBox").style.display = "block";
  sceneHistory.length = 0;
  showScene(1);
});

/* =========================================================================
   STARFIELD & CONFETTI
   ========================================================================= */
const starCanvas = document.getElementById("starfieldCanvas");
const starCtx = starCanvas.getContext("2d");
const confettiCanvas = document.getElementById("confettiCanvas");
const confettiCtx = confettiCanvas.getContext("2d");

let stars = [];
let confettiPieces = [];

function resizeCanvases() {
  starCanvas.width = confettiCanvas.width = window.innerWidth;
  starCanvas.height = confettiCanvas.height = window.innerHeight;
  stars = Array.from({ length: 85 }, () => ({
    x: Math.random() * starCanvas.width,
    y: Math.random() * starCanvas.height,
    r: Math.random() * 1.7 + 0.4,
    a: Math.random(),
    da: (Math.random() * 0.015 + 0.005) * (Math.random() < 0.5 ? 1 : -1)
  }));
}

function burstConfetti(count = 70) {
  const colors = ["#f472b6", "#c084fc", "#60a5fa", "#fde047", "#fb7185"];
  for (let i = 0; i < count; i++) {
    confettiPieces.push({
      x: Math.random() * confettiCanvas.width,
      y: -20 - Math.random() * 100,
      w: Math.random() * 8 + 4,
      h: Math.random() * 6 + 3,
      vx: (Math.random() - 0.5) * 4,
      vy: Math.random() * 3 + 2,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.2,
      color: colors[i % colors.length]
    });
  }
}

function animateEffects() {
  starCtx.clearRect(0, 0, starCanvas.width, starCanvas.height);
  for (const st of stars) {
    st.a += st.da;
    if (st.a <= 0.1 || st.a >= 1) st.da *= -1;
    starCtx.fillStyle = `rgba(255,255,255,${st.a.toFixed(2)})`;
    starCtx.beginPath();
    starCtx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
    starCtx.fill();
  }

  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  confettiPieces = confettiPieces.filter((p) => p.y < confettiCanvas.height + 20);
  for (const p of confettiPieces) {
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vRot;
    confettiCtx.save();
    confettiCtx.translate(p.x, p.y);
    confettiCtx.rotate(p.rot);
    confettiCtx.fillStyle = p.color;
    confettiCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    confettiCtx.restore();
  }

  requestAnimationFrame(animateEffects);
}

window.addEventListener("resize", resizeCanvases);
resizeCanvases();
animateEffects();

/* =========================================================================
   SCENE 1: INTERACTIVE BOW & ARROW SHOOTING HEART
   ========================================================================= */
const bowCanvas = document.getElementById("bowArrowCanvas");
const bowCtx = bowCanvas.getContext("2d");

let pullOffset = 0;
let isDraggingBow = false;
let arrowFlying = false;
let arrowX = 210;
let arrowY = 205;
let arrowVx = 0;
let heartBroken = false;
let heartBreakTimer = 0;

function drawHeartShape(ctx, cx, cy, size, fill, stroke) {
  ctx.save();
  ctx.beginPath();
  const topCurveHeight = size * 0.3;
  ctx.moveTo(cx, cy + topCurveHeight);
  ctx.bezierCurveTo(cx, cy, cx - size / 2, cy, cx - size / 2, cy + topCurveHeight);
  ctx.bezierCurveTo(cx - size / 2, cy + (size + topCurveHeight) / 2, cx, cy + (size + topCurveHeight) / 1.35, cx, cy + size);
  ctx.bezierCurveTo(cx, cy + (size + topCurveHeight) / 1.35, cx + size / 2, cy + (size + topCurveHeight) / 2, cx + size / 2, cy + topCurveHeight);
  ctx.bezierCurveTo(cx + size / 2, cy, cx, cy, cx, cy + topCurveHeight);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  ctx.restore();
}

function renderBowScene() {
  const w = bowCanvas.width;
  const h = bowCanvas.height;
  const cy = h / 2;
  const bowX = 165;
  const heartX = w - 175;

  bowCtx.clearRect(0, 0, w, h);

  // Bow arc
  bowCtx.save();
  bowCtx.strokeStyle = "#f472b6";
  bowCtx.lineWidth = 6;
  bowCtx.lineCap = "round";
  bowCtx.beginPath();
  bowCtx.arc(bowX - 24, cy, 88, -Math.PI * 0.42, Math.PI * 0.42);
  bowCtx.stroke();

  // Bowstring
  const stringPullX = bowX + 18 - pullOffset;
  bowCtx.strokeStyle = "#e9d5ff";
  bowCtx.lineWidth = 2.2;
  bowCtx.beginPath();
  bowCtx.moveTo(bowX + 12, cy - 84);
  bowCtx.lineTo(stringPullX, cy);
  bowCtx.lineTo(bowX + 12, cy + 84);
  bowCtx.stroke();
  bowCtx.restore();

  // Arrow
  const currentArrowTipX = arrowFlying ? arrowX : bowX + 95 - pullOffset;
  const currentArrowTailX = arrowFlying ? arrowX - 88 : stringPullX;

  bowCtx.save();
  bowCtx.strokeStyle = "#ffffff";
  bowCtx.lineWidth = 3.5;
  bowCtx.beginPath();
  bowCtx.moveTo(currentArrowTailX, arrowY);
  bowCtx.lineTo(currentArrowTipX, arrowY);
  bowCtx.stroke();

  // Arrowhead
  bowCtx.fillStyle = "#fde047";
  bowCtx.beginPath();
  bowCtx.moveTo(currentArrowTipX + 12, arrowY);
  bowCtx.lineTo(currentArrowTipX - 4, arrowY - 7);
  bowCtx.lineTo(currentArrowTipX - 4, arrowY + 7);
  bowCtx.closePath();
  bowCtx.fill();
  bowCtx.restore();

  // Target Heart or Broken Halves
  if (!heartBroken) {
    drawHeartShape(bowCtx, heartX, cy - 38, 78, "#ec4899", "#fbcfe8");
  } else {
    heartBreakTimer++;
    const sep = Math.min(heartBreakTimer * 0.9, 28);
    drawHeartShape(bowCtx, heartX - sep, cy - 38 - sep * 0.3, 68, "#f43f5e", "#fecdd3");
    drawHeartShape(bowCtx, heartX + sep, cy - 38 + sep * 0.3, 68, "#a855f7", "#e9d5ff");
    if (heartBreakTimer === 45) {
      burstConfetti(65);
      showScene(2);
      setTimeout(() => {
        heartBroken = false;
        heartBreakTimer = 0;
        arrowFlying = false;
        pullOffset = 0;
        arrowY = cy;
      }, 600);
    }
  }

  if (arrowFlying) {
    arrowX += arrowVx;
    if (arrowX >= heartX - 24 && !heartBroken) {
      heartBroken = true;
      arrowFlying = false;
      playTone(783.99, 0.22, "triangle");
    } else if (arrowX > w + 40) {
      arrowFlying = false;
      pullOffset = 0;
    }
  }

  requestAnimationFrame(renderBowScene);
}

bowCanvas.addEventListener("pointerdown", (e) => {
  if (arrowFlying || heartBroken) return;
  isDraggingBow = true;
  bowCanvas.setPointerCapture(e.pointerId);
});

bowCanvas.addEventListener("pointermove", (e) => {
  if (!isDraggingBow) return;
  const rect = bowCanvas.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * bowCanvas.width;
  const y = ((e.clientY - rect.top) / rect.height) * bowCanvas.height;
  pullOffset = Math.max(0, Math.min(72, 183 - x));
  arrowY = Math.max(70, Math.min(bowCanvas.height - 70, y));
});

bowCanvas.addEventListener("pointerup", () => {
  if (!isDraggingBow) return;
  isDraggingBow = false;
  if (pullOffset > 14) {
    arrowFlying = true;
    arrowX = 260 - pullOffset;
    arrowVx = 14 + pullOffset * 0.14;
    playTone(440, 0.12, "sine");
  } else {
    pullOffset = 0;
  }
});

renderBowScene();

/* =========================================================================
   PHOTOS, VIDEOS & POEMS SYNC
   ========================================================================= */
const PHOTO_SLOTS = [
  { imgId: "heroPhotoImg", placeholderId: "heroPhotoPlaceholder", label: "Photo 1 (Main)" },
  { imgId: "gift1PhotoImg", placeholderId: "gift1PhotoPlaceholder", reuploadId: "gift1ReuploadBtn", label: "Photo 2 (Gift 1)" },
  { imgId: "slot3Img", placeholderId: "slot3Placeholder", reuploadId: "slot3ReuploadBtn", label: "Photo 3 (Gift 2)" },
  { imgId: "slot4Img", placeholderId: "slot4Placeholder", reuploadId: "slot4ReuploadBtn", label: "Photo 4 (Gift 2)" },
  { imgId: "slot5Img", placeholderId: "slot5Placeholder", reuploadId: "slot5ReuploadBtn", label: "Photo 5 (Gift 2)" },
  { imgId: "scratchPhotoImg", placeholderId: "scratchFallbackView", label: "Photo 6 (Scratch)" }
];

const VIDEO_SLOTS = [
  { slotIdx: 0, videoId: "slot5Video", placeholderId: "slot5Placeholder", reuploadId: "slot5ReuploadBtn", label: "Video 1 (Gift 2)" },
  { slotIdx: 1, videoId: "gift3Video", placeholderId: "gift3VideoPlaceholder", reuploadId: "gift3ReuploadBtn", label: "Video 2 (Gift 3)" }
];

let pendingPhotoSlot = null;
let pendingVideoSlot = null;

function renderMediaSlots() {
  PHOTO_SLOTS.forEach((cfg, idx) => {
    const src = state.photos[idx];
    const img = document.getElementById(cfg.imgId);
    const ph = document.getElementById(cfg.placeholderId);
    const reBtn = cfg.reuploadId ? document.getElementById(cfg.reuploadId) : null;

    if (img) {
      if (src) {
        img.src = src;
        img.style.display = "block";
        if (ph) ph.style.display = "none";
        if (reBtn) reBtn.style.display = "inline-block";
      } else {
        img.removeAttribute("src");
        img.style.display = "none";
        if (ph) ph.style.display = "flex";
        if (reBtn) reBtn.style.display = "none";
      }
    }
  });

  VIDEO_SLOTS.forEach((vCfg) => {
    const vSrc = state.videos[vCfg.slotIdx];
    const vid = document.getElementById(vCfg.videoId);
    const ph = document.getElementById(vCfg.placeholderId);
    const reBtn = document.getElementById(vCfg.reuploadId);

    // For slot 5, video overrides photo only when a video is assigned
    if (vCfg.slotIdx === 0 && !vSrc && state.photos[4]) {
      return;
    }

    if (vid) {
      if (vSrc) {
        vid.src = vSrc;
        vid.style.display = "block";
        if (ph) ph.style.display = "none";
        if (reBtn) reBtn.style.display = "inline-block";
      } else if (!state.photos[4] || vCfg.slotIdx !== 0) {
        vid.removeAttribute("src");
        vid.style.display = "none";
        if (ph) ph.style.display = "flex";
        if (reBtn) reBtn.style.display = "none";
      }
    }
  });

  renderDrawerMediaTiles();
}

/* LOCK PHOTO AND VIDEO UPLOADS */
function triggerPhotoUpload(slotIndex) {
  return;
}

function triggerVideoUpload(videoIndex) {
  return;
}

document.getElementById("photoFileInput").addEventListener("change", (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file || pendingPhotoSlot === null) return;
  const reader = new FileReader();
  reader.onload = () => {
    state.photos[pendingPhotoSlot] = reader.result;
    if (pendingPhotoSlot === 4) {
      state.videos[0] = null; // Prefer photo 5 when uploaded directly to slot 5
    }
    saveState();
    renderMediaSlots();
    if (pendingPhotoSlot === 5) initScratchCanvas(true);
  };
  reader.readAsDataURL(file);
});

document.getElementById("videoFileInput").addEventListener("change", (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file || pendingVideoSlot === null) return;
  const reader = new FileReader();
  reader.onload = () => {
    state.videos[pendingVideoSlot] = reader.result;
    if (pendingVideoSlot === 0) {
      state.photos[4] = null; // Prefer video 1 when uploaded to slot 5
    }
    saveState();
    renderMediaSlots();
  };
  reader.readAsDataURL(file);
});

// Slot click bindings
document.getElementById("heroPhotoSurface").addEventListener("click", () => triggerPhotoUpload(0));
document.getElementById("gift1PhotoSlot").addEventListener("click", () => triggerPhotoUpload(1));
document.getElementById("gift1ReuploadBtn").addEventListener("click", (ev) => {
  ev.stopPropagation();
  triggerPhotoUpload(1);
});
document.getElementById("slot3Box").addEventListener("click", () => triggerPhotoUpload(2));
document.getElementById("slot3ReuploadBtn").addEventListener("click", (ev) => {
  ev.stopPropagation();
  triggerPhotoUpload(2);
});
document.getElementById("slot4Box").addEventListener("click", () => triggerPhotoUpload(3));
document.getElementById("slot4ReuploadBtn").addEventListener("click", (ev) => {
  ev.stopPropagation();
  triggerPhotoUpload(3);
});
document.getElementById("slot5Box").addEventListener("click", () => triggerVideoUpload(0));
document.getElementById("slot5ReuploadBtn").addEventListener("click", (ev) => {
  ev.stopPropagation();
  triggerVideoUpload(0);
});
document.getElementById("gift3VideoSlot").addEventListener("click", () => triggerVideoUpload(1));
document.getElementById("gift3ReuploadBtn").addEventListener("click", (ev) => {
  ev.stopPropagation();
  triggerVideoUpload(1);
});

function syncTextsToDom() {
  document.getElementById("birthdayMainHeading").textContent = state.heading;
  document.getElementById("shiningBadge").textContent = state.badge;
  document.getElementById("poemEditable").textContent = state.poem;
  document.getElementById("secretLetterEditable").textContent = state.secretLetter;
  document.getElementById("wishTextarea").value = state.wish;
  document.getElementById("gift3NoteTextarea").value = state.gift3Note;
  
  document.getElementById("letterEditor").value = state.letter;
  document.getElementById("finalQuestionHeading").textContent = state.finalQuestion;
  updateSoundButtons();
}

function syncTextsFromDom() {
  state.heading = document.getElementById("birthdayMainHeading").textContent.trim();
  state.badge = document.getElementById("shiningBadge").textContent.trim();
  state.finalQuestion = document.getElementById("finalQuestionHeading").textContent.trim();
  saveState();
}

["birthdayMainHeading", "shiningBadge"].forEach((id) => {
  document.getElementById(id).addEventListener("input", syncTextsFromDom);
});
["wishTextarea", "gift3NoteTextarea", "letterEditor"].forEach((id) => {
  document.getElementById(id).addEventListener("input", syncTextsFromDom);
});

/* =========================================================================
   GIFT MODALS & SECRET LETTER PASSWORD
   ========================================================================= */
function openModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.add("open");
  playTone(659.25, 0.1);
}

function closeModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.remove("open");
}

document.getElementById("giftBox1").addEventListener("click", () => openModal("gift1Modal"));
document.getElementById("giftBox2").addEventListener("click", () => openModal("gift2Modal"));
document.getElementById("giftBox3").addEventListener("click", () => openModal("gift3Modal"));

document.querySelectorAll("[data-close-modal]").forEach((btn) => {
  btn.addEventListener("click", () => closeModal(btn.getAttribute("data-close-modal")));
});

const gift1MainView = document.getElementById("gift1MainView");
const gift1PasswordView = document.getElementById("gift1PasswordView");
const gift1SecretLetterView = document.getElementById("gift1SecretLetterView");

document.getElementById("secretHeartBtn").addEventListener("click", () => {
  gift1MainView.style.display = "none";
  gift1SecretLetterView.style.display = "none";
  gift1PasswordView.style.display = "block";
  document.getElementById("secretPasswordError").textContent = "";
  document.getElementById("secretPasswordInput").value = "";
  document.getElementById("secretPasswordInput").focus();
});

document.getElementById("cancelPasswordBtn").addEventListener("click", () => {
  gift1PasswordView.style.display = "none";
  gift1MainView.style.display = "grid";
});

document.getElementById("secretPasswordForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const entered = document.getElementById("secretPasswordInput").value.trim();
  if (entered === state.secretPassword) {
    gift1PasswordView.style.display = "none";
    gift1SecretLetterView.style.display = "block";
    burstConfetti(35);
    playTone(880, 0.18);
  } else {
    document.getElementById("secretPasswordError").textContent = "Incorrect passcode. Try again!";
    playTone(220, 0.16, "sawtooth");
  }
});

document.getElementById("backFromSecretLetterBtn").addEventListener("click", () => {
  gift1SecretLetterView.style.display = "none";
  gift1MainView.style.display = "grid";
});

/* =========================================================================
   SCENE 4: SCRATCH PORTRAIT REVEAL
   ========================================================================= */
const scratchCanvas = document.getElementById("scratchCanvas");
const scratchCtx = scratchCanvas.getContext("2d");
let isScratching = false;
let scratchInitialized = false;

function initScratchCanvas(force = false) {
  if (scratchInitialized && !force) return;
  scratchInitialized = true;
  scratchCanvas.style.opacity = "1";
  scratchCtx.globalCompositeOperation = "source-over";
  const grad = scratchCtx.createLinearGradient(0, 0, scratchCanvas.width, scratchCanvas.height);
  grad.addColorStop(0, "#c084fc");
  grad.addColorStop(0.5, "#f472b6");
  grad.addColorStop(1, "#818cf8");
  scratchCtx.fillStyle = grad;
  scratchCtx.fillRect(0, 0, scratchCanvas.width, scratchCanvas.height);

  scratchCtx.fillStyle = "#ffffff";
  scratchCtx.font = "bold 16px sans-serif";
  scratchCtx.textAlign = "center";
  scratchCtx.fillText("Scratch Here ✨", scratchCanvas.width / 2, scratchCanvas.height / 2);
  updateScratchProgress();
}

function updateScratchProgress() {
  const imgData = scratchCtx.getImageData(0, 0, scratchCanvas.width, scratchCanvas.height).data;
  let transparentCount = 0;
  for (let i = 3; i < imgData.length; i += 4) {
    if (imgData[i] < 128) transparentCount++;
  }
  const totalPixels = scratchCanvas.width * scratchCanvas.height;
  const pct = Math.min(100, Math.round((transparentCount / totalPixels) * 100));
  document.getElementById("scratchPercentText").textContent = `${pct}%`;
  document.getElementById("scratchFillBar").style.width = `${pct}%`;
  if (pct >= 75) {
    scratchCanvas.style.opacity = "0";
  }
}

function scratchAt(clientX, clientY) {
  const rect = scratchCanvas.getBoundingClientRect();
  const x = ((clientX - rect.left) / rect.width) * scratchCanvas.width;
  const y = ((clientY - rect.top) / rect.height) * scratchCanvas.height;
  scratchCtx.globalCompositeOperation = "destination-out";
  scratchCtx.beginPath();
  scratchCtx.arc(x, y, 22, 0, Math.PI * 2);
  scratchCtx.fill();
  updateScratchProgress();
}

scratchCanvas.addEventListener("pointerdown", (e) => {
  isScratching = true;
  scratchAt(e.clientX, e.clientY);
});
scratchCanvas.addEventListener("pointermove", (e) => {
  if (isScratching) scratchAt(e.clientX, e.clientY);
});
window.addEventListener("pointerup", () => {
  isScratching = false;
});

document.getElementById("revealScratchBtn").addEventListener("click", () => {
  scratchCtx.clearRect(0, 0, scratchCanvas.width, scratchCanvas.height);
  updateScratchProgress();
});
document.getElementById("resetScratchBtn").addEventListener("click", () => initScratchCanvas(true));

/* =========================================================================
   SCENE 5: DODGING NO BUTTON & YES CELEBRATION
   ========================================================================= */
const noBtn = document.getElementById("noBtn");
const yesBtn = document.getElementById("yesBtn");

function dodgeNoButton() {
  const dx = (Math.random() - 0.5) * 190;
  const dy = (Math.random() - 0.5) * 80;
  noBtn.style.transform = `translate(${dx}px, ${dy}px)`;
}

noBtn.addEventListener("mouseenter", dodgeNoButton);
noBtn.addEventListener("touchstart", (e) => {
  e.preventDefault();
  dodgeNoButton();
});
noBtn.addEventListener("click", dodgeNoButton);

yesBtn.addEventListener("click", () => {
  document.getElementById("finalQuestionBox").style.display = "none";
  document.getElementById("celebrationBox").classList.add("active");
  burstConfetti(110);
  playTone(783.99, 0.25);
});

/* =========================================================================
   CUSTOMIZE DRAWER, SOUND & EXPORT/IMPORT
   ========================================================================= */
function updateSoundButtons() {
  const topBtn = document.getElementById("soundToggleBtn");
  const drawerBtn = document.getElementById("drawerSoundBtn");
  if (topBtn) topBtn.textContent = state.soundEnabled ? "🔊" : "🔇";
  if (drawerBtn) drawerBtn.textContent = state.soundEnabled ? "🔊 On" : "🔇 Off";
}

function toggleSound() {
  state.soundEnabled = !state.soundEnabled;
  updateSoundButtons();
  saveState();
}

document.getElementById("soundToggleBtn").addEventListener("click", toggleSound);
document.getElementById("drawerSoundBtn").addEventListener("click", toggleSound);

function renderDrawerMediaTiles() {
  const photoGrid = document.getElementById("photoTilesGrid");
  const videoGrid = document.getElementById("videoTilesGrid");
  if (!photoGrid || !videoGrid) return;

  photoGrid.innerHTML = "";
  PHOTO_SLOTS.forEach((cfg, idx) => {
    const tile = document.createElement("div");
    tile.className = "media-tile";
    const src = state.photos[idx];
    tile.innerHTML = `
      <div class="media-thumb">${src ? `<img src="${src}" alt="${cfg.label}" />` : cfg.label}</div>
      <button class="tile-upload-btn" type="button">Upload Photo</button>
    `;
    tile.querySelector("button").addEventListener("click", () => triggerPhotoUpload(idx));
    photoGrid.appendChild(tile);
  });

  videoGrid.innerHTML = "";
  VIDEO_SLOTS.forEach((vCfg) => {
    const tile = document.createElement("div");
    tile.className = "media-tile";
    const hasVid = Boolean(state.videos[vCfg.slotIdx]);
    tile.innerHTML = `
      <div class="media-thumb">${hasVid ? "Video Loaded ✓" : vCfg.label}</div>
      <button class="tile-upload-btn" type="button">Upload Video</button>
    `;
    tile.querySelector("button").addEventListener("click", () => triggerVideoUpload(vCfg.slotIdx));
    videoGrid.appendChild(tile);
  });
}

function populateDrawerInputs() {
  document.getElementById("drawerHeadingInput").value = state.heading;
  document.getElementById("drawerBadgeInput").value = state.badge;
  document.getElementById("drawerPoemInput").value = state.poem;
  document.getElementById("drawerSecretPasswordInput").value = state.secretPassword;
  document.getElementById("drawerSecretLetterInput").value = state.secretLetter;
  document.getElementById("drawerWishInput").value = state.wish;
  document.getElementById("drawerGift3NoteInput").value = state.gift3Note;
  document.getElementById("drawerLetterInput").value = state.letter;
  document.getElementById("drawerQuestionInput").value = state.finalQuestion;
}

document.getElementById("customizeBtn").addEventListener("click", () => {
  populateDrawerInputs();
  renderDrawerMediaTiles();
  document.getElementById("customizeDrawer").classList.add("open");
});

document.getElementById("closeDrawerBtn").addEventListener("click", () => {
  document.getElementById("customizeDrawer").classList.remove("open");
});

const drawerBindings = [
  ["drawerHeadingInput", "heading"],
  ["drawerBadgeInput", "badge"],
  ["drawerQuestionInput", "finalQuestion"]
];

drawerBindings.forEach(([inputId, key]) => {
  document.getElementById(inputId).addEventListener("input", (e) => {
    state[key] = e.target.value;
    syncTextsToDom();
    saveState();
  });
});

document.getElementById("exportJsonBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "sathana-birthday-data.json";
  a.click();
  URL.revokeObjectURL(a.href);
});

document.getElementById("importJsonBtn").addEventListener("click", () => {
  document.getElementById("jsonFileInput").value = "";
  document.getElementById("jsonFileInput").click();
});

document.getElementById("jsonFileInput").addEventListener("change", (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const imported = JSON.parse(reader.result);
      state = { ...DEFAULT_STATE, ...imported };
      saveState();
      syncTextsToDom();
      renderMediaSlots();
      populateDrawerInputs();
    } catch (err) {
      alert("Invalid JSON file.");
    }
  };
  reader.readAsText(file);
});

document.getElementById("exportStandaloneHtmlBtn").addEventListener("click", () => {
  const clone = document.documentElement.cloneNode(true);
  const bakedScript = clone.querySelector("#BAKED_STATE");
  if (bakedScript) {
    bakedScript.textContent = JSON.stringify(state);
  }
  const htmlStr = "<!DOCTYPE html>\n" + clone.outerHTML;
  const blob = new Blob([htmlStr], { type: "text/html" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "sathana-20th-birthday-standalone.html";
  a.click();
  URL.revokeObjectURL(a.href);
});

document.getElementById("resetDefaultsBtn").addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  state = {
    ...DEFAULT_STATE,
    photos: [null, null, null, null, null, null],
    videos: [null, null]
  };
  syncTextsToDom();
  renderMediaSlots();
  populateDrawerInputs();
  initScratchCanvas(true);
});

// Initialize on load

// INITIALIZE ON LOAD
loadSavedState();

// Automatically load photos from the media folder
const defaultPhotos = [
  "media/first page photo.jpeg",   // Photo 1 - Main page
  "media/gift 1 photo.jpeg",       // Photo 2 - Gift 1
  "media/gift 2 left photo.jpeg",  // Photo 3 - Gift 2
  "media/gift 2 right photo.jpeg", // Photo 4 - Gift 2
  null,                            // Photo 5 - Not used
  "media/last page photo.jpeg"     // Photo 6 - Scratch page
];

// Automatically load videos from the media folder
const defaultVideos = [
  "media/gift 2 video.mp4", // Video 1 - Gift 2
  "media/gift 3 video.mp4"  // Video 2 - Gift 3
];

// Use default media only when no uploaded media is saved
for (let i = 0; i < 6; i++) {
  if (!state.photos[i]) {
    state.photos[i] = defaultPhotos[i];
  }
}

for (let i = 0; i < 2; i++) {
  if (!state.videos[i]) {
    state.videos[i] = defaultVideos[i];
  }
}

// Display everything
syncTextsToDom();
renderMediaSlots();
