/**
 * ============================================================================
 * ROMANTIC NEW YEAR WEBSITE — MAIN APPLICATION LOGIC
 * ============================================================================
 */
(function () {
  const CFG = window.ROMANCE_CONFIG;
  const TOTAL_SCREENS = 7;

  const state = {
    currentScreen: 0,
    musicStarted: false,
    musicMuted: false,
    musicWasPlayingBeforeMedia: false,
    openedFinalLetters: new Set(),
    lastOpenedFinalId: null,
    activeAudioCardId: null,
    catchInterval: null,
    catchSpawnInterval: null,
    catchScore: 0,
    catchTimeLeft: CFG.games.catchHearts.durationSeconds,
    memoryFlipped: [],
    memoryMatchedPairs: 0,
    memoryMoves: 0,
    memoryLocked: false,
    lastSurpriseIdx: -1,
  };

  /* --------------------------------------------------------------------------
     DOM REFERENCES
  -------------------------------------------------------------------------- */
  const screens = Array.from(document.querySelectorAll(".screen"));
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const progressText = document.getElementById("progressText");
  const progressDots = document.getElementById("progressDots");

  // Music
  const bgMusic = document.getElementById("bgMusicAudio");
  const musicMuteBtn = document.getElementById("musicMuteBtn");
  const musicIcon = document.getElementById("musicIcon");
  const musicTitle = document.getElementById("musicTitle");
  const musicStatus = document.getElementById("musicStatus");
  const musicVolume = document.getElementById("musicVolume");

  // Overlays
  const letterOverlay = document.getElementById("letterOverlay");
  const closeLetterBtn = document.getElementById("closeLetterBtn");
  const videoOverlay = document.getElementById("videoOverlay");
  const closeVideoBtn = document.getElementById("closeVideoBtn");
  const audioOverlay = document.getElementById("audioOverlay");
  const closeAudioBtn = document.getElementById("closeAudioBtn");

  /* --------------------------------------------------------------------------
     INIT
  -------------------------------------------------------------------------- */
  function init() {
    window.hydrateBearContainers(document);
    applyPersonalConfig();
    buildStarsAndHearts();
    buildProgressDots();
    initNavigation();
    initMusicController();
    initGames();
    initFirstLetter();
    initVideoMemories();
    initAudioMessages();
    initFinalLetters();
    initEnding();
    initFireworks();
    goToScreen(0);
  }

  function applyPersonalConfig() {
    document.getElementById("welcomeTitle").textContent = CFG.welcome.title;
    document.getElementById("welcomeSubtitle").textContent = CFG.welcome.subtitle;
    document.getElementById("welcomeBtnText").textContent = CFG.welcome.buttonText;
    document.getElementById("firstEnvelopeLabel").textContent = CFG.firstLetter.label;
    document.getElementById("endingHeading").textContent = CFG.ending.heading;
    document.getElementById("endingMessage").textContent = CFG.ending.message;
    document.getElementById("replayBtnText").textContent = CFG.ending.replayText;
    musicTitle.textContent = CFG.music.title;
  }

  /* --------------------------------------------------------------------------
     AMBIENT STARS & FLOATING HEARTS
  -------------------------------------------------------------------------- */
  function buildStarsAndHearts() {
    const starsLayer = document.getElementById("starsLayer");
    for (let i = 0; i < 42; i++) {
      const s = document.createElement("span");
      s.className = "star-dot";
      const size = (Math.random() * 2.2 + 1).toFixed(1);
      s.style.width = `${size}px`;
      s.style.height = `${size}px`;
      s.style.left = `${Math.random() * 100}%`;
      s.style.top = `${Math.random() * 68}%`;
      s.style.setProperty("--dur", `${(Math.random() * 2.5 + 2).toFixed(1)}s`);
      starsLayer.appendChild(s);
    }

    const heartsLayer = document.getElementById("ambientHeartsLayer");
    const symbols = ["♡", "♥", "❤"];
    for (let i = 0; i < 10; i++) {
      const h = document.createElement("span");
      h.className = "ambient-heart";
      h.textContent = symbols[i % symbols.length];
      h.style.left = `${Math.random() * 94 + 3}%`;
      h.style.fontSize = `${Math.random() * 10 + 12}px`;
      h.style.animationDelay = `${(Math.random() * 8).toFixed(1)}s`;
      h.style.setProperty("--dur", `${(Math.random() * 5 + 9).toFixed(1)}s`);
      heartsLayer.appendChild(h);
    }
  }

  /* --------------------------------------------------------------------------
     NAVIGATION
  -------------------------------------------------------------------------- */
  function buildProgressDots() {
    progressDots.innerHTML = "";
    for (let i = 0; i < TOTAL_SCREENS; i++) {
      const dot = document.createElement("span");
      dot.className = "progress-dot";
      progressDots.appendChild(dot);
    }
  }

  function goToScreen(index) {
    const clamped = Math.max(0, Math.min(TOTAL_SCREENS - 1, index));
    state.currentScreen = clamped;

    screens.forEach((sc, i) => sc.classList.toggle("active", i === clamped));
    prevBtn.disabled = clamped === 0;
    nextBtn.disabled = clamped === TOTAL_SCREENS - 1;
    progressText.textContent = `${clamped + 1} / ${TOTAL_SCREENS}`;

    const dots = progressDots.querySelectorAll(".progress-dot");
    dots.forEach((d, i) => d.classList.toggle("active", i === clamped));

    // Pause Catch Hearts timer if leaving Games screen
    if (clamped !== 1) stopCatchGame();

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function initNavigation() {
    prevBtn.addEventListener("click", () => goToScreen(state.currentScreen - 1));
    nextBtn.addEventListener("click", () => goToScreen(state.currentScreen + 1));

    document.getElementById("letsBeginBtn").addEventListener("click", () => {
      startBackgroundMusic();
      goToScreen(1);
    });
  }

  /* --------------------------------------------------------------------------
     GLOBAL BACKGROUND MUSIC CONTROLLER
  -------------------------------------------------------------------------- */
  function initMusicController() {
    bgMusic.src = CFG.music.src;
    bgMusic.volume = CFG.music.defaultVolume;
    musicVolume.value = String(CFG.music.defaultVolume);

    bgMusic.addEventListener("error", () => {
      musicStatus.textContent = "Add MP3 in assets/music";
    });

    musicMuteBtn.addEventListener("click", () => {
      state.musicMuted = !state.musicMuted;
      bgMusic.muted = state.musicMuted;
      updateMusicUI();
    });

    musicVolume.addEventListener("input", () => {
      const val = parseFloat(musicVolume.value);
      bgMusic.volume = val;
      if (val > 0 && state.musicMuted) {
        state.musicMuted = false;
        bgMusic.muted = false;
      }
      updateMusicUI();
    });
  }

  function startBackgroundMusic() {
    if (state.musicStarted) return;
    state.musicStarted = true;
    bgMusic
      .play()
      .then(() => {
        musicStatus.textContent = "Playing";
        updateMusicUI();
      })
      .catch(() => {
        musicStatus.textContent = "Add MP3 / Tap 🎵";
      });
  }

  function pauseMusicForMedia() {
    if (!bgMusic.paused && state.musicStarted) {
      state.musicWasPlayingBeforeMedia = true;
      bgMusic.pause();
      musicStatus.textContent = "Paused for media";
    }
  }

  function restoreMusicAfterMedia() {
    if (state.musicWasPlayingBeforeMedia) {
      bgMusic
        .play()
        .then(() => {
          musicStatus.textContent = state.musicMuted ? "Muted" : "Playing";
        })
        .catch(() => {});
    }
    state.musicWasPlayingBeforeMedia = false;
  }

  function updateMusicUI() {
    if (state.musicMuted || bgMusic.volume === 0) {
      musicIcon.textContent = "🔇";
      if (state.musicStarted) musicStatus.textContent = "Muted";
    } else {
      musicIcon.textContent = "🎵";
      if (state.musicStarted && !bgMusic.paused) musicStatus.textContent = "Playing";
    }
  }

  /* --------------------------------------------------------------------------
     GAMES SCREEN
  -------------------------------------------------------------------------- */
  function initGames() {
    const tabs = document.querySelectorAll(".game-tab");
    const panels = {
      catch: document.getElementById("game-catch"),
      memory: document.getElementById("game-memory"),
      surprise: document.getElementById("game-surprise"),
    };

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const key = tab.getAttribute("data-game-tab");
        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle("active", active);
          t.setAttribute("aria-selected", String(active));
        });
        Object.entries(panels).forEach(([k, p]) => p.classList.toggle("active", k === key));
        if (key !== "catch") stopCatchGame();
      });
    });

    initCatchHearts();
    initMemoryMatch();
    initSurpriseGame();
  }

  /* Game 1: Catch the Hearts */
  function initCatchHearts() {
    const startBtn = document.getElementById("catchStartBtn");
    const restartBtn = document.getElementById("catchRestartBtn");
    document.getElementById("catchHint").textContent = CFG.games.catchHearts.targetHint;
    document.getElementById("catchTimer").textContent = String(CFG.games.catchHearts.durationSeconds);

    startBtn.addEventListener("click", startCatchGame);
    restartBtn.addEventListener("click", startCatchGame);
  }

  function startCatchGame() {
    stopCatchGame();
    const stage = document.getElementById("catchStage");
    const overlay = document.getElementById("catchOverlayMsg");
    const scoreEl = document.getElementById("catchScore");
    const timerEl = document.getElementById("catchTimer");

    overlay.classList.add("hidden");
    stage.querySelectorAll(".falling-heart, .catch-pop").forEach((n) => n.remove());

    state.catchScore = 0;
    state.catchTimeLeft = CFG.games.catchHearts.durationSeconds;
    scoreEl.textContent = "0";
    timerEl.textContent = String(state.catchTimeLeft);

    spawnFallingHeart();
    state.catchSpawnInterval = setInterval(spawnFallingHeart, 580);
    state.catchInterval = setInterval(() => {
      state.catchTimeLeft -= 1;
      timerEl.textContent = String(state.catchTimeLeft);
      if (state.catchTimeLeft <= 0) {
        finishCatchGame();
      }
    }, 1000);
  }

  function spawnFallingHeart() {
    const stage = document.getElementById("catchStage");
    const heart = document.createElement("button");
    heart.type = "button";
    heart.className = "falling-heart";
    const icons = ["💖", "💗", "💘", "❤️", "💕"];
    heart.textContent = icons[Math.floor(Math.random() * icons.length)];
    heart.setAttribute("aria-label", "Catch heart");

    const leftPx = Math.floor(Math.random() * Math.max(10, stage.clientWidth - 52));
    heart.style.left = `${leftPx}px`;
    const dur = (Math.random() * 1.4 + 2.2).toFixed(2);
    heart.style.setProperty("--fall-dur", `${dur}s`);

    // Tiny glowing stars & sparkles around appearing heart
    const starGlyphs = ["✨", "✦", "⋆"];
    for (let i = 0; i < 3; i++) {
      const star = document.createElement("span");
      star.className = "heart-spawn-star";
      star.textContent = starGlyphs[i % starGlyphs.length];
      star.style.left = `${leftPx + (Math.random() * 38 - 6)}px`;
      star.style.top = `${Math.floor(Math.random() * 24 + 4)}px`;
      stage.appendChild(star);
      setTimeout(() => star.remove(), 760);
    }

    heart.addEventListener("pointerdown", () => {
      state.catchScore += 1;
      document.getElementById("catchScore").textContent = String(state.catchScore);
      const topPx = heart.offsetTop;

      const pop = document.createElement("span");
      pop.className = "catch-pop";
      pop.textContent = "+1 ❤️";
      pop.style.left = heart.style.left;
      pop.style.top = `${topPx}px`;
      stage.appendChild(pop);
      setTimeout(() => pop.remove(), 660);

      // Lightweight glitter burst on tap
      spawnBurstParticles(stage, leftPx + 18, topPx + 18, "heart-glitter", ["✨", "💖", "✦", "🌸"], 6);
      heart.remove();
    });

    heart.addEventListener("animationend", () => heart.remove());
    stage.appendChild(heart);
  }

  function spawnBurstParticles(container, x, y, className, glyphs, count) {
    for (let i = 0; i < count; i++) {
      const p = document.createElement("span");
      p.className = className;
      p.textContent = glyphs[i % glyphs.length];
      p.style.left = `${x}px`;
      p.style.top = `${y}px`;
      const angle = (Math.PI * 2 * i) / count;
      const dist = 24 + Math.random() * 26;
      p.style.setProperty("--tx", `${Math.round(Math.cos(angle) * dist)}px`);
      p.style.setProperty("--ty", `${Math.round(Math.sin(angle) * dist)}px`);
      container.appendChild(p);
      setTimeout(() => p.remove(), 760);
    }
  }

  function buildCelebrationParticles(overlay) {
    const glyphs = ["💗", "✨", "💖", "🌸", "⭐"];
    for (let i = 0; i < 10; i++) {
      const sp = document.createElement("span");
      sp.className = "celebration-particle";
      sp.textContent = glyphs[i % glyphs.length];
      sp.style.left = `${6 + Math.random() * 86}%`;
      sp.style.top = `${8 + Math.random() * 80}%`;
      sp.style.setProperty("--dur", `${(2.2 + Math.random() * 1.4).toFixed(1)}s`);
      sp.style.animationDelay = `${(Math.random() * 1.2).toFixed(1)}s`;
      overlay.appendChild(sp);
    }
  }

  function stopCatchGame() {
    clearInterval(state.catchInterval);
    clearInterval(state.catchSpawnInterval);
    state.catchInterval = null;
    state.catchSpawnInterval = null;
  }

  function finishCatchGame() {
    stopCatchGame();
    const stage = document.getElementById("catchStage");
    const overlay = document.getElementById("catchOverlayMsg");
    stage.querySelectorAll(".falling-heart, .heart-spawn-star, .heart-glitter").forEach((n) => n.remove());
    overlay.classList.add("celebration-overlay");
    overlay.innerHTML = `
      <div class="mini-bear" data-bear="hug" data-pose="hugging"></div>
      <div class="celebration-lines">
        <p class="celebration-lead">You did a great job, love! ♡</p>
        <p>Every heart belongs to you.</p>
        <p>Sending you unlimited hugs and kisses. 🧸💗</p>
        <p class="celebration-sign">I love you, Bunnyyy!</p>
      </div>
      <button type="button" class="btn-primary" id="catchPlayAgainBtn">Play Again ❤️</button>
    `;
    window.hydrateBearContainers(overlay);
    buildCelebrationParticles(overlay);
    overlay.classList.remove("hidden");
    document.getElementById("catchPlayAgainBtn").addEventListener("click", startCatchGame);
  }

  /* Game 2: Our Little Memory Match */
  function initMemoryMatch() {
    document.getElementById("memoryRestartBtn").addEventListener("click", startMemoryGame);
    startMemoryGame();
  }

  function startMemoryGame() {
    const grid = document.getElementById("memoryGrid");
    const overlay = document.getElementById("memoryCompleteOverlay");
    overlay.classList.add("hidden");
    overlay.innerHTML = "";

    state.memoryFlipped = [];
    state.memoryMatchedPairs = 0;
    state.memoryMoves = 0;
    state.memoryLocked = false;
    document.getElementById("memoryMoves").textContent = "0";
    document.getElementById("memoryPairs").textContent = "0";

    const symbols = ["❤️", "🧸", "🌸", "💌", "⭐", "🦋"];
    const deck = [...symbols, ...symbols];
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    grid.innerHTML = "";
    deck.forEach((symbol, index) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "memory-card";
      card.setAttribute("data-symbol", symbol);
      card.setAttribute("data-idx", String(index));
      card.setAttribute("aria-label", "Memory card");
      card.innerHTML = `
        <span class="memory-card-inner">
          <span class="memory-card-face memory-card-back">🎀</span>
          <span class="memory-card-face memory-card-front">${symbol}</span>
        </span>
      `;
      card.addEventListener("click", () => handleMemoryCardClick(card));
      grid.appendChild(card);
    });
  }

  function handleMemoryCardClick(card) {
    if (state.memoryLocked) return;
    if (card.classList.contains("is-flipped") || card.classList.contains("is-matched")) return;

    card.classList.add("is-flipped");
    state.memoryFlipped.push(card);

    if (state.memoryFlipped.length < 2) return;

    state.memoryMoves += 1;
    document.getElementById("memoryMoves").textContent = String(state.memoryMoves);

    const [first, second] = state.memoryFlipped;
    const isMatch = first.getAttribute("data-symbol") === second.getAttribute("data-symbol");

    if (isMatch) {
      first.classList.add("is-matched");
      second.classList.add("is-matched");
      state.memoryMatchedPairs += 1;
      document.getElementById("memoryPairs").textContent = String(state.memoryMatchedPairs);
      state.memoryFlipped = [];

      const stage = document.getElementById("memoryStage");
      [first, second].forEach((c) => {
        spawnBurstParticles(
          stage,
          c.offsetLeft + c.offsetWidth / 2,
          c.offsetTop + c.offsetHeight / 2,
          "heart-glitter",
          ["✨", "💖", "⭐"],
          5
        );
      });

      if (state.memoryMatchedPairs === 6) {
        setTimeout(finishMemoryGame, 500);
      }
    } else {
      state.memoryLocked = true;
      setTimeout(() => {
        first.classList.remove("is-flipped");
        second.classList.remove("is-flipped");
        state.memoryFlipped = [];
        state.memoryLocked = false;
      }, 750);
    }
  }

  function finishMemoryGame() {
    const overlay = document.getElementById("memoryCompleteOverlay");
    overlay.classList.add("celebration-overlay");
    overlay.innerHTML = `
      <div class="memory-emoji-badge" aria-hidden="true">🧸💗🎀</div>
      <div class="celebration-lines">
        <p class="celebration-lead">You found all our little memories! 🥹💗</p>
        <p>Just like these matching cards, I hope we always find our way back to each other.</p>
        <p class="celebration-sign">I love you, Bunnyyy! 🧸</p>
      </div>
      <button type="button" class="btn-primary" id="memoryPlayAgainBtn">Play Again 🃏</button>
    `;
    buildCelebrationParticles(overlay);
    overlay.classList.remove("hidden");
    document.getElementById("memoryPlayAgainBtn").addEventListener("click", startMemoryGame);
  }

  /* Game 2: Surprise Button */
  function initSurpriseGame() {
    const btn = document.getElementById("surpriseBtn");
    const box = document.getElementById("surpriseMessageBox");
    const stage = document.getElementById("surpriseStage");
    const bearWrap = document.getElementById("surpriseBearWrap");
    const reactions = [
      { who: "bubu", pose: "holding-heart" },
      { who: "dudu", pose: "waving" },
      { who: "bubu", pose: "holding-letter" },
      { who: "hug", pose: "hugging" },
    ];

    btn.addEventListener("click", () => {
      const list = CFG.games.surprises;
      let idx = Math.floor(Math.random() * list.length);
      if (list.length > 1 && idx === state.lastSurpriseIdx) {
        idx = (idx + 1) % list.length;
      }
      state.lastSurpriseIdx = idx;
      box.textContent = list[idx];

      const r = reactions[Math.floor(Math.random() * reactions.length)];
      bearWrap.innerHTML = `<div class="mini-bear">${window.createBearSVG(r.who, r.pose)}</div>`;

      // Floating hearts burst
      for (let i = 0; i < 7; i++) {
        const h = document.createElement("span");
        h.className = "surprise-burst-heart";
        h.textContent = i % 2 === 0 ? "💖" : "✨";
        h.style.left = `${45 + (Math.random() * 20 - 10)}%`;
        h.style.top = "52%";
        h.style.setProperty("--tx", `${Math.round(Math.random() * 140 - 70)}px`);
        h.style.setProperty("--ty", `${Math.round(Math.random() * -90 - 30)}px`);
        stage.appendChild(h);
        setTimeout(() => h.remove(), 1100);
      }
    });
  }

  /* --------------------------------------------------------------------------
     LETTER OVERLAY & ENVELOPES
  -------------------------------------------------------------------------- */
  function openLetterOverlay({ badge, title, salutation, paragraphs, signature, finalId = null }) {
    document.getElementById("letterOverlayBadge").textContent = badge;
    document.getElementById("letterOverlayTitle").textContent = title;

    const salEl = document.getElementById("letterSalutation");
    salEl.textContent = salutation || "";
    salEl.classList.toggle("hidden", !salutation);

    const sigEl = document.getElementById("letterSignature");
    sigEl.textContent = signature || "";
    sigEl.classList.toggle("hidden", !signature);

    const pWrap = document.getElementById("letterParagraphs");
    pWrap.innerHTML = "";
    paragraphs.forEach((txt) => {
      const p = document.createElement("p");
      p.textContent = txt;
      pWrap.appendChild(p);
    });

    spawnPetals();
    state.lastOpenedFinalId = finalId;
    document.body.classList.add("overlay-open");
    letterOverlay.classList.remove("hidden");
  }

  function spawnPetals() {
    const layer = document.getElementById("petalsLayer");
    layer.innerHTML = "";
    const petals = ["🌸", "🌷", "💮", "✨"];
    for (let i = 0; i < 14; i++) {
      const p = document.createElement("span");
      p.className = "petal";
      p.textContent = petals[i % petals.length];
      p.style.left = `${Math.random() * 96}%`;
      p.style.animationDelay = `${(Math.random() * 4).toFixed(1)}s`;
      p.style.setProperty("--dur", `${(Math.random() * 3 + 5.5).toFixed(1)}s`);
      layer.appendChild(p);
    }
  }

  function closeLetterOverlay() {
    letterOverlay.classList.add("hidden");
    document.body.classList.remove("overlay-open");

    if (state.lastOpenedFinalId) {
      state.openedFinalLetters.add(state.lastOpenedFinalId);
      const isLast = state.openedFinalLetters.size >= CFG.finalLetters.length;
      if (isLast) {
        triggerFinalHugCelebration();
      }
      state.lastOpenedFinalId = null;
    }
  }

  function initFirstLetter() {
    const envBtn = document.getElementById("firstEnvelopeBtn");
    closeLetterBtn.addEventListener("click", closeLetterOverlay);

    envBtn.addEventListener("click", () => {
      envBtn.classList.add("is-opening");
      setTimeout(() => {
        openLetterOverlay({
          badge: "First Love Letter",
          title: CFG.firstLetter.title,
          salutation: CFG.firstLetter.salutation,
          paragraphs: CFG.firstLetter.paragraphs,
          signature: CFG.firstLetter.signature,
        });
        setTimeout(() => envBtn.classList.remove("is-opening"), 400);
      }, 420);
    });
  }

  function initFinalLetters() {
    const grid = document.getElementById("finalLettersGrid");
    grid.innerHTML = "";

    CFG.finalLetters.forEach((item) => {
      const wrap = document.createElement("div");
      wrap.className = "final-envelope-wrap";
      wrap.innerHTML = `
        <button type="button" class="envelope-card envelope-${item.color}" aria-label="${item.title}">
          <span class="envelope-flap"></span>
          <span class="envelope-paper-preview">
            <span class="preview-lines"></span>
            <span class="preview-lines short"></span>
          </span>
          <span class="envelope-pocket"></span>
          <span class="heart-seal" aria-hidden="true">❤️</span>
          <span class="envelope-label">${item.title}</span>
        </button>
        <span class="final-envelope-meta">${item.subtitle}</span>
      `;

      const btn = wrap.querySelector(".envelope-card");
      btn.addEventListener("click", () => {
        btn.classList.add("is-opening");
        setTimeout(() => {
          openLetterOverlay({
            badge: item.subtitle,
            title: item.title,
            salutation: item.salutation,
            paragraphs: item.paragraphs,
            signature: item.signature,
            finalId: item.id,
          });
          setTimeout(() => btn.classList.remove("is-opening"), 400);
        }, 400);
      });

      grid.appendChild(wrap);
    });
  }

  function triggerFinalHugCelebration() {
    const box = document.getElementById("hugCelebration");
    box.classList.remove("hidden");
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  /* --------------------------------------------------------------------------
     VIDEO MEMORIES (EXACTLY 2)
  -------------------------------------------------------------------------- */
  function initVideoMemories() {
    const container = document.getElementById("videoCardsContainer");
    const videoEl = document.getElementById("videoPlayer");
    const playPauseBtn = document.getElementById("videoPlayPauseBtn");
    const seekBar = document.getElementById("videoSeekBar");
    const volumeBar = document.getElementById("videoVolumeBar");
    const curTimeEl = document.getElementById("videoCurrentTime");
    const durEl = document.getElementById("videoDuration");
    const missingBox = document.getElementById("videoMissingPlaceholder");
    const missingPath = document.getElementById("videoMissingPath");

    container.innerHTML = "";
    CFG.videos.forEach((vid) => {
      const card = document.createElement("article");
      card.className = "media-card glass-card";
      card.innerHTML = `
        <div class="video-thumb-placeholder">
          <span class="media-badge">${vid.badge}</span>
          <button type="button" class="play-circle-btn" aria-label="Play ${vid.title}">▶</button>
        </div>
        <h3 class="media-card-title">${vid.title}</h3>
        <p class="media-card-desc">${vid.description}</p>
      `;
      card.querySelector(".play-circle-btn").addEventListener("click", () => openVideoPlayer(vid));
      container.appendChild(card);
    });

    function openVideoPlayer(vid) {
      pauseMusicForMedia();
      document.getElementById("videoOverlayTitle").textContent = vid.title;
      missingBox.classList.add("hidden");
      videoEl.classList.remove("hidden");
      videoEl.src = vid.src;
      videoEl.load();
      seekBar.value = "0";
      curTimeEl.textContent = "0:00";
      durEl.textContent = "0:00";
      playPauseBtn.textContent = "▶ Play";

      document.body.classList.add("overlay-open");
      videoOverlay.classList.remove("hidden");
    }

    videoEl.addEventListener("error", () => {
      videoEl.classList.add("hidden");
      missingBox.classList.remove("hidden");
      missingPath.textContent = `Place your video at: ${videoEl.getAttribute("src")}`;
    });

    videoEl.addEventListener("loadedmetadata", () => {
      durEl.textContent = formatTime(videoEl.duration);
    });

    videoEl.addEventListener("timeupdate", () => {
      if (videoEl.duration) {
        seekBar.value = String((videoEl.currentTime / videoEl.duration) * 100);
        curTimeEl.textContent = formatTime(videoEl.currentTime);
      }
    });

    videoEl.addEventListener("ended", () => {
      playPauseBtn.textContent = "▶ Play";
    });

    playPauseBtn.addEventListener("click", () => {
      if (videoEl.paused) {
        videoEl.play().catch(() => {});
        playPauseBtn.textContent = "❚❚ Pause";
      } else {
        videoEl.pause();
        playPauseBtn.textContent = "▶ Play";
      }
    });

    seekBar.addEventListener("input", () => {
      if (videoEl.duration) {
        videoEl.currentTime = (parseFloat(seekBar.value) / 100) * videoEl.duration;
      }
    });

    volumeBar.addEventListener("input", () => {
      videoEl.volume = parseFloat(volumeBar.value);
    });

    closeVideoBtn.addEventListener("click", () => {
      videoEl.pause();
      videoOverlay.classList.add("hidden");
      document.body.classList.remove("overlay-open");
      restoreMusicAfterMedia();
    });
  }

  /* --------------------------------------------------------------------------
     AUDIO MESSAGES (EXACTLY 2)
  -------------------------------------------------------------------------- */
  function initAudioMessages() {
    const container = document.getElementById("audioCardsContainer");
    const audioEl = document.getElementById("voiceAudioPlayer");
    const playPauseBtn = document.getElementById("audioPlayPauseBtn");
    const seekBar = document.getElementById("audioSeekBar");
    const volumeBar = document.getElementById("audioVolumeBar");
    const curTimeEl = document.getElementById("audioCurrentTime");
    const durEl = document.getElementById("audioDuration");
    const overlayWave = document.getElementById("overlayWaveform");
    const missingBox = document.getElementById("audioMissingPlaceholder");
    const missingPath = document.getElementById("audioMissingPath");

    container.innerHTML = "";
    CFG.audios.forEach((aud) => {
      const card = document.createElement("article");
      card.className = "media-card glass-card";
      card.innerHTML = `
        <div class="audio-card-row">
          <button type="button" class="play-circle-btn" aria-label="Play ${aud.title}">▶</button>
          <div class="audio-card-info">
            <span class="eyebrow">${aud.badge}</span>
            <h3 class="media-card-title">${aud.title}</h3>
          </div>
        </div>
        <p class="media-card-desc">${aud.description}</p>
        <div class="waveform-bars" data-card-wave="${aud.id}" aria-hidden="true">
          <span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span>
        </div>
        <div class="mini-progress-track">
          <div class="mini-progress-fill" data-card-progress="${aud.id}"></div>
        </div>
      `;
      card.querySelector(".play-circle-btn").addEventListener("click", () => openAudioPlayer(aud));
      container.appendChild(card);
    });

    function openAudioPlayer(aud) {
      // Stop any previous voice recording
      audioEl.pause();
      pauseMusicForMedia();

      state.activeAudioCardId = aud.id;
      document.getElementById("audioOverlayTitle").textContent = aud.title;
      document.getElementById("audioOverlayDesc").textContent = aud.description;
      missingBox.classList.add("hidden");
      overlayWave.classList.remove("is-playing");
      document.querySelectorAll("[data-card-wave]").forEach((w) => w.classList.remove("is-playing"));

      audioEl.src = aud.src;
      audioEl.load();
      seekBar.value = "0";
      curTimeEl.textContent = "0:00";
      durEl.textContent = "0:00";
      playPauseBtn.textContent = "▶ Play";

      document.body.classList.add("overlay-open");
      audioOverlay.classList.remove("hidden");
    }

    audioEl.addEventListener("error", () => {
      missingBox.classList.remove("hidden");
      missingPath.textContent = `Audio file not found yet — add it at: ${audioEl.getAttribute("src")}`;
    });

    audioEl.addEventListener("loadedmetadata", () => {
      durEl.textContent = formatTime(audioEl.duration);
    });

    audioEl.addEventListener("timeupdate", () => {
      if (!audioEl.duration) return;
      const pct = (audioEl.currentTime / audioEl.duration) * 100;
      seekBar.value = String(pct);
      curTimeEl.textContent = formatTime(audioEl.currentTime);
      if (state.activeAudioCardId) {
        const bar = document.querySelector(`[data-card-progress="${state.activeAudioCardId}"]`);
        if (bar) bar.style.width = `${pct}%`;
      }
    });

    audioEl.addEventListener("play", () => {
      pauseMusicForMedia();
      overlayWave.classList.add("is-playing");
      if (state.activeAudioCardId) {
        const w = document.querySelector(`[data-card-wave="${state.activeAudioCardId}"]`);
        if (w) w.classList.add("is-playing");
      }
      playPauseBtn.textContent = "❚❚ Pause";
    });

    audioEl.addEventListener("pause", () => {
      overlayWave.classList.remove("is-playing");
      document.querySelectorAll("[data-card-wave]").forEach((w) => w.classList.remove("is-playing"));
      playPauseBtn.textContent = "▶ Play";
    });

    audioEl.addEventListener("ended", () => {
      overlayWave.classList.remove("is-playing");
      playPauseBtn.textContent = "▶ Play";
    });

    playPauseBtn.addEventListener("click", () => {
      if (audioEl.paused) {
        audioEl.play().catch(() => {});
      } else {
        audioEl.pause();
      }
    });

    seekBar.addEventListener("input", () => {
      if (audioEl.duration) {
        audioEl.currentTime = (parseFloat(seekBar.value) / 100) * audioEl.duration;
      }
    });

    volumeBar.addEventListener("input", () => {
      audioEl.volume = parseFloat(volumeBar.value);
    });

    closeAudioBtn.addEventListener("click", () => {
      audioEl.pause();
      audioOverlay.classList.add("hidden");
      document.body.classList.remove("overlay-open");
      restoreMusicAfterMedia();
    });
  }

  /* --------------------------------------------------------------------------
     ENDING SCREEN
  -------------------------------------------------------------------------- */
  function initEnding() {
    document.getElementById("replayBtn").addEventListener("click", () => {
      goToScreen(0);
    });
  }

  /* --------------------------------------------------------------------------
     LIGHTWEIGHT FIREWORKS (WELCOME & ENDING SCREENS)
  -------------------------------------------------------------------------- */
  function initFireworks() {
    const canvas = document.getElementById("fireworksCanvas");
    const ctx = canvas.getContext("2d");
    let particles = [];

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    function spawnBurst() {
      const onWelcome = state.currentScreen === 0;
      const onEnding = state.currentScreen === 6;
      if (!onWelcome && !onEnding) return;

      const x = Math.random() * canvas.width * 0.8 + canvas.width * 0.1;
      const y = Math.random() * canvas.height * 0.38 + 40;
      const colors = onEnding
        ? ["#ffe28a", "#ffd166", "#fff1b8", "#ffb6cf"]
        : ["#ffb6cf", "#d8c7ff", "#ffe3a3", "#ff8ab8"];
      const color = colors[Math.floor(Math.random() * colors.length)];

      for (let i = 0; i < 18; i++) {
        const angle = (Math.PI * 2 * i) / 18;
        const speed = Math.random() * 1.6 + 0.7;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          color,
        });
      }
    }

    setInterval(spawnBurst, 1500);

    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles = particles.filter((p) => p.alpha > 0.03);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.015;
        p.alpha *= 0.965;
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* --------------------------------------------------------------------------
     HELPERS
  -------------------------------------------------------------------------- */
  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  }

  document.addEventListener("DOMContentLoaded", init);
})();
