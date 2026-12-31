const canvas = document.getElementById("sky");
const fireworks = new FireworksEngine(canvas);
const flowers = new FlowerEngine(canvas);
const audio = new AudioManager();

const scenes = {
  countdown: document.getElementById("countdownScene"),
  waiting: document.getElementById("waitingScene"),
  reveal: document.getElementById("revealScene"),
  character: document.getElementById("characterScene"),
  letter: document.getElementById("letterOverlay"),
  final: document.getElementById("finalScene")
};

const countdownNumber = document.getElementById("countdownNumber");
const continueButton = document.getElementById("continueButton");
const envelope = document.getElementById("envelope");
const closeLetter = document.getElementById("closeLetter");
const soundToggle = document.getElementById("soundToggle");
const volume = document.getElementById("volume");
const effectsToggle = document.getElementById("effectsToggle");
const qualityButton = document.getElementById("qualityButton");
const fullscreenButton = document.getElementById("fullscreenButton");
const replayButton = document.getElementById("replayButton");
const envelopeGuide = document.getElementById("envelopeGuide");
const closeGuide = document.getElementById("closeGuide");

document.body.append(envelopeGuide, closeGuide);

let state = "COUNTDOWN";
let locked = false;
let lastFirework = 0;
let lastSmallFirework = 0;
let effectsEnabled = true;
let quality = "HQ";
let guidanceResizeObserver = null;
const lightBurst = document.getElementById("lightBurst");

function setGuideVisible(group, visible) {
  group?.classList.toggle("visible", visible);
}

const guidanceOptions = {
  envelope: { preferredAngle: 0, desktopWidth: 130, mobileWidth: 88 },
  closeLetter: { preferredAngle: 0, desktopWidth: 130, mobileWidth: 88 }
};

function positionGuide(group, target) {
  if (!group || !target) return;
  const rect = target.getBoundingClientRect();
  if (!rect.width || !rect.height) return;

  const config = guidanceOptions[target.id];
  if (!config) return;
  const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
  const viewportHeight = document.documentElement.clientHeight || window.innerHeight;
  const guideHeight = 44;
  const clearance = 10;
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const desiredWidth = viewportWidth <= 600 ? config.mobileWidth : config.desktopWidth;
  const candidates = [
    { angle: config.preferredAngle, room: centerX },
    { angle: 180, room: viewportWidth - centerX },
    { angle: 90, room: centerY },
    { angle: 270, room: viewportHeight - centerY }
  ];
  const fittingDirection = candidates.find(option => option.room >= desiredWidth + clearance);
  const direction = fittingDirection || candidates.reduce((best, option) => option.room > best.room ? option : best);
  const guideWidth = Math.max(52, Math.min(desiredWidth, direction.room - clearance));
  const angle = direction.angle;

  group.style.setProperty("--guide-width", `${guideWidth}px`);
  group.style.width = `${guideWidth}px`;
  group.style.left = `${centerX - guideWidth}px`;
  group.style.top = `${centerY - guideHeight / 2}px`;
  group.dataset.labelPosition = centerY + guideHeight / 2 + 28 > viewportHeight ? "above" : "below";

  const arrow = group.querySelector(".guidance-arrow");
  const ring = group.querySelector(".attention-ring");
  if (arrow) arrow.style.transformOrigin = `${guideWidth}px 22px`;
  if (arrow) arrow.style.transform = `rotate(${angle}deg)`;
  if (ring) {
    ring.style.position = "absolute";
    ring.style.left = `${guideWidth}px`;
    ring.style.top = "22px";
    ring.style.zIndex = "81";
  }
}

function updateGuidanceArrows() {
  if ((state === "BOY_WITH_LETTER" || state === "READY_TO_OPEN") && envelope && scenes.character.classList.contains("active")) {
    setGuideVisible(envelopeGuide, true);
    positionGuide(envelopeGuide, envelope);
  } else {
    setGuideVisible(envelopeGuide, false);
  }

  if (state === "LETTER_OPEN" && scenes.letter.classList.contains("open")) {
    setGuideVisible(closeGuide, true);
    positionGuide(closeGuide, closeLetter);
  } else {
    setGuideVisible(closeGuide, false);
  }
}

function fireLightBurst() {
  lightBurst.classList.remove("fire");
  void lightBurst.offsetWidth;
  lightBurst.classList.add("fire");
}

function showScene(name) {
  Object.entries(scenes).forEach(([key, el]) => {
    if (el.classList.contains("scene")) el.classList.remove("active");
  });
  if (scenes[name]?.classList.contains("scene")) scenes[name].classList.add("active");
}

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function runCountdown() {
  const values = ["3", "2", "1"];
  for (const value of values) {
    countdownNumber.textContent = value;
    countdownNumber.style.animation = "none";
    void countdownNumber.offsetWidth;
    countdownNumber.style.animation = "countdownIn .82s cubic-bezier(.16,.75,.18,1) both";
    audio.countdown();
    document.body.animate(
      [{ transform: "translate(0)" }, { transform: "translate(2px,-1px)" }, { transform: "translate(-2px,1px)" }, { transform: "translate(0)" }],
      { duration: 260 }
    );
    await wait(1000);
  }

  state = "WAITING";
  countdownNumber.textContent = "";
  fireworks.launch(window.innerWidth / 2, window.innerHeight * .42, true);
  fireworks.launch(window.innerWidth * .28, window.innerHeight * .36, true);
  fireworks.launch(window.innerWidth * .72, window.innerHeight * .38, true);
  audio.burst();
  await wait(500);
  showScene("waiting");
  flowers.active = true;
  flowers.gathering = false;
  for (let i = 0; i < 38; i++) flowers.spawn();
}

continueButton.addEventListener("click", async () => {
  if (locked || state !== "WAITING") return;
  locked = true;
  continueButton.disabled = true;
  state = "NEW_YEAR_REVEAL";
  flowers.beginGather();
  audio.magic();
  fireLightBurst();

  await wait(250);
  fireworks.launch(window.innerWidth / 2, window.innerHeight / 2, true);
  await wait(900);
  fireworks.launch(window.innerWidth * .22, window.innerHeight * .38, true);
  fireworks.launch(window.innerWidth * .78, window.innerHeight * .34, true);
  await wait(700);
  flowers.gathering = false;
  flowers.flowers.length = 0;
  fireworks.launch(window.innerWidth / 2, window.innerHeight * .38, true);
  fireworks.launch(window.innerWidth * .12, window.innerHeight * .32, false);
  fireworks.launch(window.innerWidth * .88, window.innerHeight * .32, false);
  fireLightBurst();
  showScene("reveal");

  await wait(4200);
  state = "PRESENTING";
  showScene("character");
  envelope.style.pointerEvents = "none";
  envelope.classList.remove("ready");
  await wait(window.innerWidth < 700 ? 1200 : 1800);
  state = "READY_TO_OPEN";
  envelope.style.pointerEvents = "auto";
  envelope.classList.add("ready");
  locked = false;
});

envelope.addEventListener("pointerdown", async event => {
  event.preventDefault();
  event.stopPropagation();
  if (locked || state !== "READY_TO_OPEN") return;
  locked = true;
  state = "LETTER_OPENING";
  setGuideVisible(envelopeGuide, false);
  setGuideVisible(closeGuide, false);
  envelope.style.pointerEvents = "none";
  envelope.classList.remove("ready");

  scenes.letter.classList.add("open");
  scenes.letter.setAttribute("aria-hidden", "false");
  audio.magic();
  for (let i = 0; i < 14; i++) flowers.spawn(1);

  await wait(1700);
  state = "LETTER_OPEN";
  closeLetter.classList.add("ready");
  locked = false;
});

closeLetter.addEventListener("pointerdown", async event => {
  event.preventDefault();
  event.stopPropagation();
  if (locked || state !== "LETTER_OPEN") return;
  locked = true;
  state = "LETTER_CLOSING";
  closeLetter.classList.remove("ready");
  setGuideVisible(closeGuide, false);
  scenes.letter.classList.remove("open");
  scenes.letter.setAttribute("aria-hidden", "true");
  audio.magic();

  await wait(850);
  state = "FINAL_SURPRISE";
  showScene("final");
  flowers.spray("both", 30);
  fireLightBurst();
  envelope.style.pointerEvents = "auto";
  locked = false;
});

soundToggle.addEventListener("click", async () => {
  if (!audio.enabled) {
    await audio.ensure();
    audio.setEnabled(true);
    soundToggle.classList.remove("muted");
    soundToggle.setAttribute("aria-label", "Tắt âm thanh");
    soundToggle.querySelector(".sound-icon").textContent = "♪";
    audio.magic();
  } else {
    audio.setEnabled(false);
    soundToggle.classList.add("muted");
    soundToggle.setAttribute("aria-label", "Bật âm thanh");
  }
});

volume.addEventListener("input", () => {
  audio.setVolume(Number(volume.value) / 100);
});

effectsToggle.addEventListener("click", () => {
  effectsEnabled = !effectsEnabled;
  effectsToggle.classList.toggle("active", effectsEnabled);
  effectsToggle.setAttribute("aria-label", effectsEnabled ? "Tắt hiệu ứng" : "Bật hiệu ứng");
  fireworks.enabled = effectsEnabled;
  flowers.active = effectsEnabled;
  if (!effectsEnabled) {
    fireworks.particles.length = 0;
    flowers.flowers.length = 0;
  }
});

qualityButton.addEventListener("click", () => {
  if (quality === "HQ") {
    quality = "BAL";
    fireworks.setIntensity("low");
  } else if (quality === "BAL") {
    quality = "PERF";
    fireworks.setIntensity("low");
  } else {
    quality = "HQ";
    fireworks.setIntensity("high");
  }
  qualityButton.textContent = quality;
  qualityButton.setAttribute("aria-label", `Chế độ chất lượng: ${quality}`);
});

fullscreenButton.addEventListener("click", async () => {
  if (!document.fullscreenElement) {
    await document.documentElement.requestFullscreen?.();
  } else {
    await document.exitFullscreen?.();
  }
});

replayButton.addEventListener("click", () => {
  if (locked) return;
  state = "COUNTDOWN";
  locked = false;
  continueButton.disabled = false;
  scenes.letter.classList.remove("open");
  scenes.letter.setAttribute("aria-hidden", "true");
  setGuideVisible(envelopeGuide, false);
  setGuideVisible(closeGuide, false);
  envelope.style.pointerEvents = "auto";
  envelope.classList.remove("ready");
  closeLetter.classList.remove("ready");
  flowers.reset();
  fireworks.particles.length = 0;
  Object.entries(scenes).forEach(([, el]) => {
    if (el.classList.contains("scene")) el.classList.remove("active");
  });
  scenes.countdown.classList.add("active");
  runCountdown();
});

canvas.addEventListener("pointerdown", event => {
  if (!effectsEnabled || event.target !== canvas) return;
  fireworks.launch(event.clientX, event.clientY, false);
  audio.burst();
});

window.addEventListener("pointermove", event => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const x = (event.clientX / window.innerWidth - .5) * -12;
  const y = (event.clientY / window.innerHeight - .5) * -8;
  document.documentElement.style.setProperty("--parallax-x", `${x}px`);
  document.documentElement.style.setProperty("--parallax-y", `${y}px`);
});

const handleViewportChange = () => {
  updateGuidanceArrows();
  if (window.visualViewport) {
    document.documentElement.style.setProperty("--viewport-height", `${window.visualViewport.height}px`);
  }
};
window.addEventListener("resize", handleViewportChange);
window.addEventListener("orientationchange", () => setTimeout(handleViewportChange, 150));
window.visualViewport?.addEventListener("resize", handleViewportChange);
window.visualViewport?.addEventListener("scroll", handleViewportChange);

if ("ResizeObserver" in window) {
  guidanceResizeObserver = new ResizeObserver(updateGuidanceArrows);
  [
    envelope,
    closeLetter,
    document.querySelector(".letter-wrap"),
    document.querySelector(".letter"),
    document.getElementById("boy")
  ].forEach(target => {
    if (target) guidanceResizeObserver.observe(target);
  });
}

document.fonts?.ready.then(updateGuidanceArrows);
document.fonts?.addEventListener("loadingdone", updateGuidanceArrows);

function animate(time) {
  flowers.syncSize(window.innerWidth, window.innerHeight);
  fireworks.update();
  flowers.update();
  updateGuidanceArrows();

  if (state === "WAITING" || state === "NEW_YEAR_REVEAL") {
    if (time - lastFirework > 1150) {
      fireworks.launch(
        window.innerWidth * (.12 + Math.random() * .76),
        window.innerHeight * (.18 + Math.random() * .42),
        Math.random() > .72
      );
      lastFirework = time;
    }
  } else if (state === "PRESENTING" || state === "READY_TO_OPEN" || state === "BOY_WITH_LETTER" || state === "LETTER_OPEN" || state === "LETTER_CLOSING") {
    if (time - lastFirework > 2200) {
      fireworks.launch(window.innerWidth * (.1 + Math.random() * .8), window.innerHeight * (.16 + Math.random() * .38), false);
      lastFirework = time;
    }
  } else if (state === "FINAL_SURPRISE") {
    if (time - lastSmallFirework > 2400) {
      fireworks.launch(window.innerWidth * (.1 + Math.random() * .8), window.innerHeight * (.12 + Math.random() * .38), Math.random() > .82);
      flowers.spray("both", 5);
      lastSmallFirework = time;
    }
  }

  requestAnimationFrame(animate);
}

runCountdown();
requestAnimationFrame(animate);
