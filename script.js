/* =====================================================================
   Birthday Website for Sama — Interactive Experience & Animations
   ===================================================================== */

(function () {
  "use strict";

  // -------------------- DOM REFERENCES --------------------
  const body = document.body;
  const topControls = document.getElementById("topControls");
  const soundToggle = document.getElementById("soundToggle");
  const replayBtn = document.getElementById("replayBtn");

  const scenes = {
    intro: document.getElementById("sceneIntro"),
    welcome: document.getElementById("sceneWelcome"),
    reasons: document.getElementById("sceneReasons"),
    envelope: document.getElementById("sceneEnvelope"),
  };

  const introDisplay = document.getElementById("introDisplay");
  const introSub = document.getElementById("introSub");
  const introCakeEmblem = document.getElementById("introCakeEmblem");
  const skipIntroBtn = document.getElementById("skipIntroBtn");

  const startJourneyBtn = document.getElementById("startJourneyBtn");

  const cards = Array.from(document.querySelectorAll(".love-card"));
  const dots = Array.from(document.querySelectorAll(".dot"));
  const prevCardBtn = document.getElementById("prevCardBtn");
  const nextCardBtn = document.getElementById("nextCardBtn");
  const cardCounter = document.getElementById("cardCounter");
  const continueWrap = document.getElementById("continueWrap");
  const continueBtn = document.getElementById("continueBtn");

  const envelopeBtn = document.getElementById("envelopeBtn");
  const envelopeEl = document.getElementById("envelope");
  const letterOverlay = document.getElementById("letterOverlay");
  const letterBackdrop = document.getElementById("letterBackdrop");
  const closeLetterBtn = document.getElementById("closeLetterBtn");
  const foldLetterBtn = document.getElementById("foldLetterBtn");

  const ambientCanvas = document.getElementById("ambientCanvas");
  const flowersCanvas = document.getElementById("flowersCanvas");

  // -------------------- STATE --------------------
  let currentScene = "intro";
  let currentCardIndex = 0;
  let introCancelled = false;
  let introCelebrating = false;
  let introTimers = [];
  let letterOpenTimer = null;
  let flowerBurstActive = false;

  // -------------------- HELPERS --------------------
  function schedule(fn, delay) {
    const id = window.setTimeout(fn, delay);
    introTimers.push(id);
    return id;
  }

  function clearIntroTimers() {
    introTimers.forEach((id) => window.clearTimeout(id));
    introTimers = [];
  }

  function showScene(name) {
    currentScene = name;
    Object.keys(scenes).forEach((key) => {
      const el = scenes[key];
      const active = key === name;
      el.classList.toggle("is-active", active);
      el.setAttribute("aria-hidden", active ? "false" : "true");
    });

    body.className = `scene-active-${name}`;

    if (name === "intro") {
      topControls.classList.remove("is-visible");
    } else {
      topControls.classList.add("is-visible");
    }

    if (name === "envelope") {
      startFlowersLoop();
    } else {
      stopFlowersLoopSoon();
    }
  }

  // -------------------- SCENE 1: LETTER-BY-LETTER OPENING --------------------
  const introSequence = [
    { text: "3", className: "is-countdown", letterDelay: 0, hold: 900 },
    { text: "2", className: "is-countdown", letterDelay: 0, hold: 900 },
    { text: "1", className: "is-countdown", letterDelay: 0, hold: 950 },
    { text: "Happy Birthday", className: "is-phrase", letterDelay: 75, hold: 950 },
    { text: "To My Love", className: "is-phrase", letterDelay: 85, hold: 950 },
    { text: "Smsema", className: "is-name", letterDelay: 135, hold: 1500 },
  ];

  function renderLetters(text, className, letterDelay) {
    introDisplay.className = `intro-display ${className}`.trim();
    introDisplay.innerHTML = "";

    let idx = 0;
    const words = text.split(" ");
    words.forEach((word, wIdx) => {
      const wordWrap = document.createElement("span");
      wordWrap.className = "intro-word";
      Array.from(word).forEach((ch) => {
        const span = document.createElement("span");
        span.className = "intro-letter";
        span.textContent = ch;
        span.style.animationDelay = `${idx * letterDelay}ms`;
        wordWrap.appendChild(span);
        idx += 1;
      });
      introDisplay.appendChild(wordWrap);
      if (wIdx < words.length - 1) idx += 1;
    });
  }

  function renderFinalIntroLine() {
    introDisplay.className = "intro-display is-full-line";
    introDisplay.innerHTML = "";
    const parts = [
      { word: "Happy", isGold: false },
      { word: "Birthday", isGold: false },
      { word: "to", isGold: false },
      { word: "my", isGold: false },
      { word: "love", isGold: false },
      { word: "Smsema", isGold: true },
    ];
    let delay = 0;
    parts.forEach((part) => {
      const wordWrap = document.createElement("span");
      if (part.isGold) wordWrap.className = "gold-word";
      Array.from(part.word).forEach((ch) => {
        const span = document.createElement("span");
        span.className = "intro-letter";
        span.textContent = ch;
        span.style.animationDelay = `${delay}ms`;
        wordWrap.appendChild(span);
        delay += 42;
      });
      introDisplay.appendChild(wordWrap);
      delay += 60;
    });
    introSub.textContent = "With all my love";
    if (introCakeEmblem) introCakeEmblem.classList.add("is-visible");
    triggerIntroCelebrationBurst(32);
    schedule(() => introSub.classList.add("is-visible"), 600);
  }

  function playIntro() {
    clearIntroTimers();
    introCancelled = false;
    introCelebrating = false;
    scenes.intro.classList.remove("is-celebrating");
    introSub.classList.remove("is-visible");
    introSub.textContent = "";
    introDisplay.innerHTML = "";
    if (introCakeEmblem) introCakeEmblem.classList.remove("is-visible");
    showScene("intro");

    let stepIndex = 0;

    function runNextStep() {
      if (introCancelled) return;

      if (stepIndex >= introSequence.length) {
        renderFinalIntroLine();
        schedule(() => {
          if (!introCancelled) {
            introDisplay.classList.add("is-leaving");
            introSub.classList.remove("is-visible");
            if (introCakeEmblem) introCakeEmblem.classList.remove("is-visible");
            schedule(() => {
              if (!introCancelled) showScene("welcome");
            }, 620);
          }
        }, 2500);
        return;
      }

      const step = introSequence[stepIndex];
      renderLetters(step.text, step.className, step.letterDelay);

      if (step.text === "Happy Birthday") {
        introCelebrating = true;
        scenes.intro.classList.add("is-celebrating");
        if (introCakeEmblem) introCakeEmblem.classList.add("is-visible");
        triggerIntroCelebrationBurst(24);
      } else if (step.text === "Smsema") {
        triggerIntroCelebrationBurst(28);
      }

      const revealDuration = Math.max(0, step.text.length - 1) * step.letterDelay + 700;
      const totalBeforeLeave = revealDuration + step.hold;

      schedule(() => {
        if (introCancelled) return;
        introDisplay.classList.add("is-leaving");
        schedule(() => {
          if (introCancelled) return;
          stepIndex += 1;
          runNextStep();
        }, 560);
      }, totalBeforeLeave);
    }

    schedule(runNextStep, 420);
  }

  skipIntroBtn.addEventListener("click", () => {
    introCancelled = true;
    clearIntroTimers();
    showScene("welcome");
  });

  // -------------------- SCENE 2 -> SCENE 3 --------------------
  startJourneyBtn.addEventListener("click", () => {
    setCard(0);
    showScene("reasons");
  });

  // -------------------- SCENE 3: CARDS ONE BY ONE --------------------
  function setCard(index) {
    const clamped = Math.max(0, Math.min(cards.length - 1, index));
    currentCardIndex = clamped;

    cards.forEach((card, i) => {
      card.classList.remove("is-current", "is-prev", "is-next");
      if (i === clamped) {
        card.classList.add("is-current");
      } else if (i < clamped) {
        card.classList.add("is-prev");
      } else {
        card.classList.add("is-next");
      }
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === clamped);
    });

    prevCardBtn.disabled = clamped === 0;
    nextCardBtn.disabled = clamped === cards.length - 1;
    cardCounter.textContent = `0${clamped + 1} / 0${cards.length}`;

    const isLast = clamped === cards.length - 1;
    continueWrap.classList.toggle("is-visible", isLast);
  }

  prevCardBtn.addEventListener("click", () => setCard(currentCardIndex - 1));
  nextCardBtn.addEventListener("click", () => setCard(currentCardIndex + 1));

  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const target = Number(dot.dataset.goto);
      if (!Number.isNaN(target)) setCard(target);
    });
  });

  // Gentle swipe support on cards for mobile
  let touchStartX = null;
  const cardStage = document.getElementById("cardStage");
  cardStage.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.changedTouches[0].clientX;
    },
    { passive: true }
  );
  cardStage.addEventListener(
    "touchend",
    (e) => {
      if (touchStartX === null) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      touchStartX = null;
      if (Math.abs(dx) > 45) {
        if (dx < 0) setCard(currentCardIndex + 1);
        else setCard(currentCardIndex - 1);
      }
    },
    { passive: true }
  );

  // Keyboard navigation
  window.addEventListener("keydown", (e) => {
    if (currentScene === "reasons") {
      if (e.key === "ArrowRight") setCard(currentCardIndex + 1);
      if (e.key === "ArrowLeft") setCard(currentCardIndex - 1);
    } else if (e.key === "Escape" && letterOverlay.classList.contains("is-open")) {
      closeLetter();
    }
  });

  // -------------------- SCENE 3 -> SCENE 4 --------------------
  continueBtn.addEventListener("click", () => {
    closeLetter(true);
    showScene("envelope");
  });

  // -------------------- SCENE 4: ENVELOPE & LETTER --------------------
  function openEnvelopeAndLetter() {
    if (envelopeEl.classList.contains("is-open")) {
      showLetterOverlay();
      return;
    }

    envelopeEl.classList.add("is-open");
    scenes.envelope.classList.add("is-letter-open");
    triggerFlowerBurst();

    if (letterOpenTimer) window.clearTimeout(letterOpenTimer);
    letterOpenTimer = window.setTimeout(() => {
      showLetterOverlay();
    }, 980);
  }

  function showLetterOverlay() {
    letterOverlay.classList.add("is-open");
    letterOverlay.setAttribute("aria-hidden", "false");
    const scroller = letterOverlay.querySelector(".letter-scroll");
    if (scroller) scroller.scrollTop = 0;
  }

  function closeLetter(instant = false) {
    if (letterOpenTimer) {
      window.clearTimeout(letterOpenTimer);
      letterOpenTimer = null;
    }
    letterOverlay.classList.remove("is-open");
    letterOverlay.setAttribute("aria-hidden", "true");

    if (instant) {
      envelopeEl.classList.remove("is-open");
      scenes.envelope.classList.remove("is-letter-open");
    } else {
      window.setTimeout(() => {
        envelopeEl.classList.remove("is-open");
        scenes.envelope.classList.remove("is-letter-open");
      }, 380);
    }
  }

  envelopeBtn.addEventListener("click", openEnvelopeAndLetter);
  closeLetterBtn.addEventListener("click", () => closeLetter(false));
  foldLetterBtn.addEventListener("click", () => closeLetter(false));
  letterBackdrop.addEventListener("click", () => closeLetter(false));

  // Replay button
  replayBtn.addEventListener("click", () => {
    closeLetter(true);
    setCard(0);
    playIntro();
  });

  // -------------------- AMBIENT FLOATING DUST + INTRO PETALS/CONFETTI --------------------
  const ambientCtx = ambientCanvas.getContext("2d");
  let ambientParticles = [];
  let introPetals = [];
  let celebrationBursts = [];
  let ambientRaf = null;

  function resizeCanvases() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    [ambientCanvas, flowersCanvas].forEach((canvas) => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    });
  }

  const introPetalColors = [
    ["#cf3450", "#7d0e22"],
    ["#e68ca0", "#aa3750"],
    ["#f2cfd6", "#c46b7f"],
    ["#a31932", "#590817"],
  ];

  function createIntroPetal(randomY = false) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    // Bias softly toward left & right margins so the center text stays crisp
    const side = Math.random();
    let x;
    if (side < 0.42) x = Math.random() * w * 0.34;
    else if (side < 0.84) x = w - Math.random() * w * 0.34;
    else x = Math.random() * w;

    return {
      x,
      y: randomY ? Math.random() * h : -24 - Math.random() * 60,
      size: Math.random() * 7 + 5.5,
      vx: (Math.random() - 0.5) * 0.32,
      vy: Math.random() * 0.65 + 0.32,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.022,
      tilt: Math.random() * Math.PI,
      tiltSpeed: (Math.random() - 0.5) * 0.022,
      swayPhase: Math.random() * Math.PI * 2,
      alpha: Math.random() * 0.34 + 0.28,
      palette: introPetalColors[Math.floor(Math.random() * introPetalColors.length)],
      isBlossom: Math.random() < 0.25,
    };
  }

  function triggerIntroCelebrationBurst(count = 26) {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const goldShades = ["#f5df9f", "#dfc088", "#e89fae", "#fff1d0", "#c94661"];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 3.8 + 1.4;
      const kind = Math.random() < 0.48 ? "confetti" : Math.random() < 0.7 ? "sparkle" : "petal";
      celebrationBursts.push({
        x: cx + (Math.random() - 0.5) * 60,
        y: cy + (Math.random() - 0.5) * 30,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        size: kind === "petal" ? Math.random() * 6 + 5 : Math.random() * 5 + 3.5,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.14,
        alpha: 0.92,
        color: goldShades[Math.floor(Math.random() * goldShades.length)],
        gravity: 0.038,
        kind,
      });
    }
  }

  function initAmbient() {
    ambientParticles = [];
    const count = Math.min(64, Math.floor((window.innerWidth * window.innerHeight) / 22000));
    for (let i = 0; i < count; i++) {
      ambientParticles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: Math.random() * 1.9 + 0.5,
        vy: -(Math.random() * 0.22 + 0.06),
        vx: (Math.random() - 0.5) * 0.14,
        alpha: Math.random() * 0.5 + 0.15,
        phase: Math.random() * Math.PI * 2,
        isGold: Math.random() > 0.3,
      });
    }

    introPetals = [];
    const petalCount = Math.min(18, Math.max(10, Math.floor(window.innerWidth / 85)));
    for (let i = 0; i < petalCount; i++) {
      introPetals.push(createIntroPetal(true));
    }
  }

  function drawAmbient(time) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    ambientCtx.clearRect(0, 0, w, h);

    if (currentScene !== "envelope") {
      ambientParticles.forEach((p) => {
        p.x += p.vx + Math.sin(time * 0.0007 + p.phase) * 0.12;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = h + 10;
          p.x = Math.random() * w;
        }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;

        const twinkle = 0.65 + 0.35 * Math.sin(time * 0.002 + p.phase);
        ambientCtx.beginPath();
        ambientCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ambientCtx.fillStyle = p.isGold
          ? `rgba(223, 192, 136, ${p.alpha * twinkle})`
          : `rgba(235, 165, 178, ${p.alpha * 0.7 * twinkle})`;
        ambientCtx.fill();
      });
    }

    // Gentle drifting flowers & rose petals on the opening screen (after countdown 1)
    if (currentScene === "intro" && introCelebrating) {
      introPetals.forEach((p, idx) => {
        p.x += p.vx + Math.sin(time * 0.0009 + p.swayPhase) * 0.45;
        p.y += p.vy;
        p.rot += p.rotSpeed;
        p.tilt += p.tiltSpeed;
        drawSinglePetal(ambientCtx, p);
        if (p.y > h + 30) {
          introPetals[idx] = createIntroPetal(false);
        }
      });
    }

    // Champagne-gold birthday bursts triggered on Happy Birthday & Sama
    for (let i = celebrationBursts.length - 1; i >= 0; i--) {
      const b = celebrationBursts[i];
      b.vy += b.gravity;
      b.vx *= 0.985;
      b.x += b.vx;
      b.y += b.vy;
      b.rot += b.rotSpeed;
      b.alpha -= 0.0075;

      if (b.alpha <= 0 || b.y > h + 40) {
        celebrationBursts.splice(i, 1);
        continue;
      }

      ambientCtx.save();
      ambientCtx.translate(b.x, b.y);
      ambientCtx.rotate(b.rot);
      ambientCtx.globalAlpha = b.alpha;
      ambientCtx.fillStyle = b.color;

      if (b.kind === "confetti") {
        ambientCtx.fillRect(-b.size, -b.size * 0.42, b.size * 2, b.size * 0.84);
      } else if (b.kind === "sparkle") {
        const s = b.size;
        ambientCtx.beginPath();
        ambientCtx.moveTo(0, -s);
        ambientCtx.lineTo(s * 0.28, -s * 0.28);
        ambientCtx.lineTo(s, 0);
        ambientCtx.lineTo(s * 0.28, s * 0.28);
        ambientCtx.lineTo(0, s);
        ambientCtx.lineTo(-s * 0.28, s * 0.28);
        ambientCtx.lineTo(-s, 0);
        ambientCtx.lineTo(-s * 0.28, -s * 0.28);
        ambientCtx.closePath();
        ambientCtx.fill();
      } else {
        const s = b.size;
        ambientCtx.beginPath();
        ambientCtx.moveTo(0, s * 0.7);
        ambientCtx.bezierCurveTo(-s, s * 0.2, -s * 0.85, -s * 0.9, 0, -s * 0.5);
        ambientCtx.bezierCurveTo(s * 0.85, -s * 0.9, s, s * 0.2, 0, s * 0.7);
        ambientCtx.closePath();
        ambientCtx.fill();
      }
      ambientCtx.restore();
    }

    ambientRaf = window.requestAnimationFrame(drawAmbient);
  }

  // -------------------- FALLING FLOWERS & ROSE PETALS (SCENE 4) --------------------
  const flowersCtx = flowersCanvas.getContext("2d");
  let petals = [];
  let flowersRaf = null;
  let flowersRunning = false;

  const petalPalettes = [
    ["#b3152c", "#740919"], // Rich crimson
    ["#d12842", "#8e1125"], // Velvet rose red
    ["#8f0f22", "#4e0611"], // Deep burgundy
    ["#e06c7f", "#a1243b"], // Soft blush rose
    ["#f2b5bf", "#c44b60"], // Light romantic rose
  ];

  function createPetal(randomY = false, burst = false) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const palette = petalPalettes[Math.floor(Math.random() * petalPalettes.length)];
    const isBlossom = Math.random() < 0.24; // ~24% miniature falling flowers

    if (burst) {
      const cx = w / 2;
      const cy = h / 2 - 20;
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 4.5 + 1.8;
      return {
        x: cx + (Math.random() - 0.5) * 40,
        y: cy + (Math.random() - 0.5) * 20,
        size: isBlossom ? Math.random() * 8 + 9 : Math.random() * 9 + 7,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.4,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.08,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: Math.random() * 1.4 + 0.5,
        tilt: Math.random() * Math.PI,
        tiltSpeed: (Math.random() - 0.5) * 0.05,
        palette,
        alpha: Math.random() * 0.35 + 0.65,
        isBlossom,
        gravity: 0.055,
        isBurst: true,
      };
    }

    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : -30 - Math.random() * 60,
      size: isBlossom ? Math.random() * 8 + 8 : Math.random() * 10 + 7,
      vx: (Math.random() - 0.5) * 0.45,
      vy: Math.random() * 1.05 + 0.55,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.028,
      swayPhase: Math.random() * Math.PI * 2,
      swayAmp: Math.random() * 1.4 + 0.4,
      tilt: Math.random() * Math.PI,
      tiltSpeed: (Math.random() - 0.5) * 0.025,
      palette,
      alpha: Math.random() * 0.42 + 0.45,
      isBlossom,
      gravity: 0,
      isBurst: false,
    };
  }

  function initFlowers() {
    petals = [];
    const count = Math.min(48, Math.max(26, Math.floor(window.innerWidth / 28)));
    for (let i = 0; i < count; i++) {
      petals.push(createPetal(true, false));
    }
  }

  function triggerFlowerBurst() {
    flowerBurstActive = true;
    for (let i = 0; i < 24; i++) {
      petals.push(createPetal(false, true));
    }
    window.setTimeout(() => {
      flowerBurstActive = false;
    }, 3500);
  }

  function drawSinglePetal(ctx, p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    const scaleY = 0.52 + 0.48 * Math.abs(Math.cos(p.tilt));
    ctx.scale(1, scaleY);
    ctx.globalAlpha = p.alpha;

    if (p.isBlossom) {
      // Delicate 5-petal rose/flower blossom
      const r = p.size;
      const grad = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
      grad.addColorStop(0, p.palette[0]);
      grad.addColorStop(1, p.palette[1]);
      ctx.fillStyle = grad;

      for (let i = 0; i < 5; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI * 2) / 5);
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.48, r * 0.42, r * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // Subtle golden flower center
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(235, 200, 130, 0.85)";
      ctx.fill();
    } else {
      // Realistic soft rose petal silhouette
      const s = p.size;
      const grad = ctx.createLinearGradient(-s, -s, s, s);
      grad.addColorStop(0, p.palette[0]);
      grad.addColorStop(1, p.palette[1]);
      ctx.fillStyle = grad;

      ctx.beginPath();
      ctx.moveTo(0, s * 0.72);
      ctx.bezierCurveTo(-s * 1.15, s * 0.2, -s * 0.92, -s * 0.95, 0, -s * 0.55);
      ctx.bezierCurveTo(s * 0.92, -s * 0.95, s * 1.15, s * 0.2, 0, s * 0.72);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  function drawFlowers(time) {
    if (!flowersRunning) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    flowersCtx.clearRect(0, 0, w, h);

    for (let i = petals.length - 1; i >= 0; i--) {
      const p = petals[i];
      if (p.isBurst) {
        p.vy += p.gravity;
        p.vx *= 0.985;
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= 0.004;
      } else {
        p.x += p.vx + Math.sin(time * 0.001 + p.swayPhase) * p.swayAmp * 0.55;
        p.y += p.vy;
      }
      p.rot += p.rotSpeed;
      p.tilt += p.tiltSpeed;

      drawSinglePetal(flowersCtx, p);

      if (p.isBurst && (p.alpha <= 0 || p.y > h + 50)) {
        petals.splice(i, 1);
      } else if (!p.isBurst && p.y > h + 40) {
        petals[i] = createPetal(false, false);
      }
    }

    flowersRaf = window.requestAnimationFrame(drawFlowers);
  }

  function startFlowersLoop() {
    if (flowersRunning) return;
    if (petals.length === 0) initFlowers();
    flowersRunning = true;
    flowersRaf = window.requestAnimationFrame(drawFlowers);
  }

  function stopFlowersLoopSoon() {
    if (!flowersRunning) return;
    window.setTimeout(() => {
      if (currentScene !== "envelope") {
        flowersRunning = false;
        if (flowersRaf) window.cancelAnimationFrame(flowersRaf);
        flowersCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    }, 1100);
  }

  // -------------------- OPTIONAL GENTLE MUSIC BOX (WEB AUDIO) --------------------
  let audioCtx = null;
  let musicPlaying = false;
  let musicInterval = null;
  let noteStep = 0;

  // Soft romantic music-box arpeggio in F major / D minor warmth
  const melodyNotes = [
    349.23, 440.0, 523.25, 659.25, 523.25, 440.0, // Fmaj7
    293.66, 349.23, 440.0, 523.25, 440.0, 349.23, // Dm7
    233.08, 293.66, 349.23, 440.0, 349.23, 293.66, // Bbmaj7
    261.63, 329.63, 392.0, 523.25, 392.0, 329.63, // C
  ];

  function playMusicBoxNote(freq) {
    if (!audioCtx || !musicPlaying) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 1.9);
  }

  function startMusic() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    musicPlaying = true;
    soundToggle.setAttribute("aria-pressed", "true");
    playMusicBoxNote(melodyNotes[noteStep % melodyNotes.length]);
    noteStep += 1;
    musicInterval = window.setInterval(() => {
      playMusicBoxNote(melodyNotes[noteStep % melodyNotes.length]);
      noteStep += 1;
    }, 640);
  }

  function stopMusic() {
    musicPlaying = false;
    soundToggle.setAttribute("aria-pressed", "false");
    if (musicInterval) {
      window.clearInterval(musicInterval);
      musicInterval = null;
    }
  }

  soundToggle.addEventListener("click", () => {
    if (musicPlaying) stopMusic();
    else startMusic();
  });

  // -------------------- INIT --------------------
  window.addEventListener("resize", () => {
    resizeCanvases();
    initAmbient();
  });

  resizeCanvases();
  initAmbient();
  ambientRaf = window.requestAnimationFrame(drawAmbient);
  playIntro();
})();
