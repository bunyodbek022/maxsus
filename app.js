(() => {
  const cfg = window.INVITE_CONFIG;
  if (!cfg) {
    console.error("INVITE_CONFIG topilmadi (config.js yuklanmagan).");
    return;
  }

  const state = {
    step: 1,
    escapeCount: 0,
    date: "",
    time: "",
    food: null,
    foodCustom: "",
    dessert: null,
    dessertCustom: "",
    extras: [],
    extrasCustom: "",
    note: "",
    isSending: false,
    musicPlaying: false
  };

  // DOM elementlar
  const steps = Array.from(document.querySelectorAll(".step"));
  const backBtn = document.getElementById("back-btn");
  const progressHearts = document.getElementById("progress-hearts");
  const musicBtn = document.getElementById("music-btn");
  const floatingBg = document.getElementById("floating-bg");

  const recipientSlot = document.getElementById("recipient-name-slot");
  const envelopeHint = document.getElementById("envelope-hint");
  const envelopeBtn = document.getElementById("envelope-btn");
  const envelopeEl = document.getElementById("envelope");

  const questionTitle = document.getElementById("question-title");
  const choiceArena = document.getElementById("choice-arena");
  const yesBtn = document.getElementById("yes-btn");
  const noBtn = document.getElementById("no-btn");
  const escapeHint = document.getElementById("escape-hint");

  const dateInput = document.getElementById("date-input");
  const timeInput = document.getElementById("time-input");
  const quickDates = document.getElementById("quick-dates");
  const quickTimes = document.getElementById("quick-times");
  const timeError = document.getElementById("time-error");
  const timeNextBtn = document.getElementById("time-next-btn");

  const foodGrid = document.getElementById("food-grid");
  const foodCustomInput = document.getElementById("food-custom-input");
  const foodNextBtn = document.getElementById("food-next-btn");

  const dessertGrid = document.getElementById("dessert-grid");
  const dessertCustomInput = document.getElementById("dessert-custom-input");
  const dessertNextBtn = document.getElementById("dessert-next-btn");

  const extrasGrid = document.getElementById("extras-grid");
  const extrasCustomInput = document.getElementById("extras-custom-input");
  const noteInput = document.getElementById("note-input");
  const extrasNextBtn = document.getElementById("extras-next-btn");

  const ticketCouple = document.getElementById("ticket-couple");
  const ticketDetails = document.getElementById("ticket-details");
  const sendBtn = document.getElementById("send-btn");
  const retryBtn = document.getElementById("retry-btn");
  const submitErrorBox = document.getElementById("submit-error-box");
  const submitErrorText = document.getElementById("submit-error-text");

  const sentTitle = document.getElementById("sent-title");
  const sentSubtitle = document.getElementById("sent-subtitle");
  const sentSummary = document.getElementById("sent-summary");
  const declinedTitle = document.getElementById("declined-title");
  const restartBtn = document.getElementById("restart-btn");

  // --- Boshlang'ich matnlarni config.js dan yuklash ---
  function applyConfigTexts() {
    recipientSlot.textContent = cfg.recipientName;
    envelopeHint.textContent = cfg.envelopeHint;
    questionTitle.textContent = cfg.questionText;
    declinedTitle.textContent = cfg.declineMessage;
    sentTitle.textContent = cfg.successTitle;
    sentSubtitle.textContent = cfg.successSubtitle;
    ticketCouple.textContent = `${cfg.recipientName} & ${cfg.senderName}`;
    document.title = `${cfg.recipientName}, senga bir gapim bor... 💌`;
  }

  // --- Fonda uchayotgan yurakchalar va gulbarglar ---
  function initFloatingBackground() {
    const symbols = ["💖", "🌸", "🩷", "🌺", "✨", "🌷"];
    const count = 18;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = "floating-particle";
      el.textContent = symbols[i % symbols.length];
      el.style.left = `${Math.random() * 96}%`;
      el.style.fontSize = `${14 + Math.random() * 14}px`;
      el.style.animationDuration = `${9 + Math.random() * 9}s`;
      el.style.animationDelay = `${-Math.random() * 14}s`;
      el.style.setProperty("--drift", `${(Math.random() - 0.5) * 80}px`);
      el.style.setProperty("--spin", `${(Math.random() - 0.5) * 320}deg`);
      fragment.appendChild(el);
    }

    floatingBg.appendChild(fragment);
  }

  // --- Progress yurakchalar va navigatsiya ---
  function renderProgress() {
    progressHearts.innerHTML = "";
    const numericStep = typeof state.step === "number" ? state.step : 7;

    for (let i = 1; i <= 7; i++) {
      const heart = document.createElement("span");
      heart.className = "progress-heart";
      if (i < numericStep) heart.classList.add("is-done");
      if (i === numericStep) heart.classList.add("is-current");
      heart.textContent = i <= numericStep ? "♥" : "♡";
      progressHearts.appendChild(heart);
    }

    progressHearts.setAttribute("aria-valuenow", String(numericStep));
  }

  function goToStep(nextStep) {
    state.step = nextStep;

    steps.forEach((section) => {
      const target = section.dataset.step;
      const isMatch = target === String(nextStep);
      section.classList.toggle("is-active", isMatch);
    });

    const showBack = typeof nextStep === "number" && nextStep >= 2 && nextStep <= 7;
    backBtn.classList.toggle("is-hidden", !showBack);

    renderProgress();

    if (nextStep === 7) {
      renderTicket();
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  backBtn.addEventListener("click", () => {
    if (typeof state.step === "number" && state.step > 1) {
      goToStep(state.step - 1);
    }
  });

  // --- Musiqa (MP3 bo'lsa MP3, bo'lmasa Web Audio romantik ohang) ---
  let audioEl = null;
  let audioCtx = null;
  let melodyTimer = null;

  const MELODY_NOTES = [
    349.23, 440.0, 523.25, 659.25, 587.33, 523.25,
    440.0, 392.0, 440.0, 523.25, 440.0, 349.23
  ];
  let noteIndex = 0;

  function playSoftNote(freq) {
    if (!audioCtx || !state.musicPlaying) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.055, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 1.0);
  }

  function startMusic() {
    if (cfg.musicUrl) {
      if (!audioEl) {
        audioEl = new Audio(cfg.musicUrl);
        audioEl.loop = true;
        audioEl.volume = 0.45;
      }
      audioEl.play().catch(() => {});
    } else {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtx) {
        audioCtx = new AudioCtx();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }
      if (!melodyTimer) {
        playSoftNote(MELODY_NOTES[noteIndex % MELODY_NOTES.length]);
        noteIndex++;
        melodyTimer = window.setInterval(() => {
          playSoftNote(MELODY_NOTES[noteIndex % MELODY_NOTES.length]);
          noteIndex++;
        }, 680);
      }
    }
    state.musicPlaying = true;
    musicBtn.setAttribute("aria-pressed", "true");
  }

  function stopMusic() {
    if (audioEl) {
      audioEl.pause();
    }
    if (melodyTimer) {
      clearInterval(melodyTimer);
      melodyTimer = null;
    }
    state.musicPlaying = false;
    musicBtn.setAttribute("aria-pressed", "false");
  }

  musicBtn.addEventListener("click", () => {
    if (state.musicPlaying) {
      stopMusic();
    } else {
      startMusic();
    }
  });

  // --- Konfetti va yuraklar portlashi ---
  const confettiCanvas = document.getElementById("confetti-canvas");
  const ctx = confettiCanvas.getContext("2d");
  let particles = [];
  let animFrameId = null;

  function resizeCanvas() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  function launchCelebration() {
    const colors = ["#e11d48", "#f472b6", "#fb7185", "#fda4af", "#fbbf24", "#ffffff"];
    const originX = window.innerWidth / 2;
    const originY = window.innerHeight * 0.45;

    for (let i = 0; i < 75; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 8;
      particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3,
        size: 6 + Math.random() * 7,
        color: colors[i % colors.length],
        isHeart: i % 3 === 0,
        alpha: 1,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.2
      });
    }

    if (!animFrameId) {
      animateConfetti();
    }
  }

  function drawHeart(x, y, size, rotation, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    const s = size * 0.6;
    ctx.moveTo(0, s * 0.35);
    ctx.bezierCurveTo(-s, -s * 0.4, -s * 1.1, s * 0.7, 0, s * 1.35);
    ctx.bezierCurveTo(s * 1.1, s * 0.7, s, -s * 0.4, 0, s * 0.35);
    ctx.fill();
    ctx.restore();
  }

  function animateConfetti() {
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

    particles = particles.filter((p) => p.alpha > 0.03 && p.y < confettiCanvas.height + 40);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.22;
      p.vx *= 0.99;
      p.rotation += p.rotSpeed;
      p.alpha -= 0.012;

      if (p.isHeart) {
        drawHeart(p.x, p.y, p.size, p.rotation, p.color, Math.max(0, p.alpha));
      } else {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      }
    }

    if (particles.length > 0) {
      animFrameId = requestAnimationFrame(animateConfetti);
    } else {
      animFrameId = null;
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  // --- 1-QADAM: Konvert ---
  let envelopeOpened = false;
  envelopeBtn.addEventListener("click", () => {
    if (envelopeOpened) return;
    envelopeOpened = true;
    envelopeEl.classList.add("is-open");

    window.setTimeout(() => {
      goToStep(2);
    }, 680);
  });

  // --- 2-QADAM: Savol va qochadigan "Yo'q" tugmasi ---
  const MAX_ESCAPES = 6;

  function moveNoButtonSafely() {
    const arenaRect = choiceArena.getBoundingClientRect();
    const yesRect = yesBtn.getBoundingClientRect();
    const noRect = noBtn.getBoundingClientRect();

    const pad = 10;
    const maxX = Math.max(pad, arenaRect.width - noRect.width - pad);
    const maxY = Math.max(pad, arenaRect.height - noRect.height - pad);

    // "Ha" tugmasining arena ichidagi koordinatalari (14px xavfsiz masofa bilan)
    const yesLocal = {
      left: yesRect.left - arenaRect.left - 14,
      right: yesRect.right - arenaRect.left + 14,
      top: yesRect.top - arenaRect.top - 14,
      bottom: yesRect.bottom - arenaRect.top + 14
    };

    let chosenX = pad;
    let chosenY = maxY;
    let found = false;

    for (let attempt = 0; attempt < 50; attempt++) {
      const candidateX = pad + Math.random() * Math.max(0, maxX - pad);
      const candidateY = pad + Math.random() * Math.max(0, maxY - pad);

      const overlapsYes =
        candidateX < yesLocal.right &&
        candidateX + noRect.width > yesLocal.left &&
        candidateY < yesLocal.bottom &&
        candidateY + noRect.height > yesLocal.top;

      if (!overlapsYes) {
        chosenX = candidateX;
        chosenY = candidateY;
        found = true;
        break;
      }
    }

    if (!found) {
      // Zaxira: "Ha" dan eng uzoq burchak
      chosenX = yesLocal.left > arenaRect.width / 2 ? pad : maxX;
      chosenY = yesLocal.top > arenaRect.height / 2 ? pad : maxY;
    }

    noBtn.classList.add("is-roaming");
    noBtn.style.left = `${Math.round(chosenX)}px`;
    noBtn.style.top = `${Math.round(chosenY)}px`;
  }

  function handleNoDodge(e) {
    if (state.escapeCount >= MAX_ESCAPES) {
      return; // 6 martadan keyin to'xtaydi va bosiladigan bo'ladi
    }

    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    state.escapeCount += 1;
    const texts = cfg.noButtonTexts || [];
    const nextLabel = texts[Math.min(state.escapeCount - 1, texts.length - 1)] || "Rostdanmi?";
    noBtn.textContent = nextLabel;

    // "Ha" tugmasi biroz kattalashadi
    const scale = 1 + state.escapeCount * 0.075;
    yesBtn.style.transform = `scale(${scale.toFixed(3)})`;

    moveNoButtonSafely();

    if (state.escapeCount >= MAX_ESCAPES) {
      escapeHint.textContent = "Xo'p, endi qochmayman... lekin 'Ha' baribir chiroyliroq 😉";
    }
  }

  // Kompyuterda kursor yaqinlashganda
  noBtn.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse" && state.escapeCount < MAX_ESCAPES) {
      handleNoDodge(e);
    }
  });

  // Telefonda bosmoqchi bo'lganda
  noBtn.addEventListener("touchstart", (e) => {
    if (state.escapeCount < MAX_ESCAPES) {
      handleNoDodge(e);
    }
  }, { passive: false });

  noBtn.addEventListener("click", (e) => {
    if (state.escapeCount < MAX_ESCAPES) {
      handleNoDodge(e);
      return;
    }
    goToStep("declined");
  });

  yesBtn.addEventListener("click", () => {
    launchCelebration();
    window.setTimeout(() => {
      goToStep(3);
    }, 520);
  });

  restartBtn.addEventListener("click", () => {
    state.escapeCount = 0;
    noBtn.textContent = "Yo'q";
    noBtn.classList.remove("is-roaming");
    noBtn.style.left = "";
    noBtn.style.top = "";
    yesBtn.style.transform = "";
    escapeHint.textContent = "";
    goToStep(2);
  });

  // --- 3-QADAM: Sana va Soat ---
  function getLocalTodayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function addDaysISO(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function initDateAndTime() {
    const todayISO = getLocalTodayISO();
    dateInput.min = todayISO;

    const tomorrowISO = addDaysISO(1);
    state.date = tomorrowISO;
    dateInput.value = tomorrowISO;

    state.time = "18:00";
    timeInput.value = "18:00";

    const quickOptions = [
      { label: "Bugun", value: todayISO },
      { label: "Ertaga", value: tomorrowISO },
      { label: "Indinga", value: addDaysISO(2) }
    ];

    quickDates.innerHTML = "";
    quickOptions.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip";
      btn.textContent = opt.label;
      btn.dataset.date = opt.value;
      if (opt.value === state.date) btn.classList.add("is-active");
      btn.addEventListener("click", () => {
        dateInput.value = opt.value;
        state.date = opt.value;
        timeError.textContent = "";
        syncQuickChips();
      });
      quickDates.appendChild(btn);
    });

    quickTimes.querySelectorAll(".chip").forEach((chip) => {
      if (chip.dataset.time === state.time) chip.classList.add("is-active");
      chip.addEventListener("click", () => {
        timeInput.value = chip.dataset.time;
        state.time = chip.dataset.time;
        timeError.textContent = "";
        syncQuickChips();
      });
    });

    dateInput.addEventListener("change", () => {
      state.date = dateInput.value;
      timeError.textContent = "";
      syncQuickChips();
    });

    timeInput.addEventListener("change", () => {
      state.time = timeInput.value;
      timeError.textContent = "";
      syncQuickChips();
    });
  }

  function syncQuickChips() {
    quickDates.querySelectorAll(".chip").forEach((c) => {
      c.classList.toggle("is-active", c.dataset.date === dateInput.value);
    });
    quickTimes.querySelectorAll(".chip").forEach((c) => {
      c.classList.toggle("is-active", c.dataset.time === timeInput.value);
    });
  }

  function validateDateTime() {
    const selectedDate = dateInput.value;
    const selectedTime = timeInput.value;
    const todayISO = getLocalTodayISO();

    if (!selectedDate || !selectedTime) {
      timeError.textContent = "Iltimos, sana va soatni tanla 🗓️";
      return false;
    }

    if (selectedDate < todayISO) {
      timeError.textContent = "O'tib ketgan kunni tanlab bo'lmaydi 😊";
      return false;
    }

    if (selectedDate === todayISO) {
      const now = new Date();
      const currentHHMM = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      if (selectedTime <= currentHHMM) {
        timeError.textContent = "Bugun uchun hozirgidan keyingi soatni tanla ⏰";
        return false;
      }
    }

    state.date = selectedDate;
    state.time = selectedTime;
    timeError.textContent = "";
    return true;
  }

  timeNextBtn.addEventListener("click", () => {
    if (validateDateTime()) {
      goToStep(4);
    }
  });

  // --- 4, 5, 6 QADAMLAR: Rasmli kartochkalar ---
  function buildOptionCard(option, isSelected, onToggle) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "option-card";
    if (isSelected) card.classList.add("is-selected");
    card.setAttribute("aria-pressed", String(isSelected));

    const media = document.createElement("div");
    media.className = "option-media";

    const emojiFallback = document.createElement("span");
    emojiFallback.className = "option-emoji-fallback";
    emojiFallback.textContent = option.emoji || "✨";

    if (option.image) {
      const img = document.createElement("img");
      img.src = option.image;
      img.alt = option.label;
      img.loading = "lazy";
      emojiFallback.style.display = "none";

      img.addEventListener("error", () => {
        img.remove();
        emojiFallback.style.display = "block";
      });

      media.appendChild(img);
    }

    media.appendChild(emojiFallback);

    const badge = document.createElement("span");
    badge.className = "option-heart-badge";
    badge.setAttribute("aria-hidden", "true");
    badge.textContent = "❤️";
    media.appendChild(badge);

    const body = document.createElement("div");
    body.className = "option-body";

    const title = document.createElement("span");
    title.className = "option-title";
    title.textContent = option.label;

    const sub = document.createElement("span");
    sub.className = "option-sub";
    sub.textContent = option.subtitle || "";

    body.appendChild(title);
    if (option.subtitle) body.appendChild(sub);

    card.appendChild(media);
    card.appendChild(body);
    card.addEventListener("click", onToggle);

    return card;
  }

  function updateFoodNextState() {
    const hasChoice = Boolean(state.food || state.foodCustom.trim());
    foodNextBtn.disabled = !hasChoice;
    foodNextBtn.textContent = hasChoice ? "Davom etish →" : "Tanlang va davom eting →";
  }

  function updateDessertNextState() {
    const hasChoice = Boolean(state.dessert || state.dessertCustom.trim());
    dessertNextBtn.disabled = !hasChoice;
    dessertNextBtn.textContent = hasChoice ? "Davom etish →" : "Tanlang va davom eting →";
  }

  function renderFoodGrid() {
    foodGrid.innerHTML = "";
    cfg.foodOptions.forEach((opt) => {
      const isSelected = state.food?.id === opt.id;
      const card = buildOptionCard(opt, isSelected, () => {
        state.food = opt;
        state.foodCustom = "";
        foodCustomInput.value = "";
        updateFoodNextState();
        renderFoodGrid();
      });
      foodGrid.appendChild(card);
    });
  }

  function renderDessertGrid() {
    dessertGrid.innerHTML = "";
    cfg.dessertOptions.forEach((opt) => {
      const isSelected = state.dessert?.id === opt.id;
      const card = buildOptionCard(opt, isSelected, () => {
        state.dessert = opt;
        state.dessertCustom = "";
        dessertCustomInput.value = "";
        updateDessertNextState();
        renderDessertGrid();
      });
      dessertGrid.appendChild(card);
    });
  }

  function renderExtrasGrid() {
    extrasGrid.innerHTML = "";
    cfg.extraOptions.forEach((opt) => {
      const isSelected = state.extras.some((item) => item.id === opt.id);
      const card = buildOptionCard(opt, isSelected, () => {
        if (isSelected) {
          state.extras = state.extras.filter((item) => item.id !== opt.id);
        } else {
          state.extras = [...state.extras, opt];
        }
        renderExtrasGrid();
      });
      extrasGrid.appendChild(card);
    });
  }

  foodCustomInput.addEventListener("input", () => {
    state.foodCustom = foodCustomInput.value;
    if (state.foodCustom.trim()) {
      state.food = null;
      renderFoodGrid();
    }
    updateFoodNextState();
  });

  dessertCustomInput.addEventListener("input", () => {
    state.dessertCustom = dessertCustomInput.value;
    if (state.dessertCustom.trim()) {
      state.dessert = null;
      renderDessertGrid();
    }
    updateDessertNextState();
  });

  extrasCustomInput.addEventListener("input", () => {
    state.extrasCustom = extrasCustomInput.value;
  });

  foodNextBtn.addEventListener("click", () => {
    if (state.food || state.foodCustom.trim()) goToStep(5);
  });

  dessertNextBtn.addEventListener("click", () => {
    if (state.dessert || state.dessertCustom.trim()) goToStep(6);
  });

  extrasNextBtn.addEventListener("click", () => {
    state.extrasCustom = extrasCustomInput.value.trim();
    state.note = noteInput.value.trim();
    goToStep(7);
  });

  // --- 7-QADAM: Chipta va Yuborish ---
  function formatUzbekDate(isoDate) {
    if (!isoDate) return "";
    const months = [
      "yanvar", "fevral", "mart", "aprel", "may", "iyun",
      "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"
    ];
    const [y, m, d] = isoDate.split("-");
    const monthName = months[Number(m) - 1] || m;
    return `${Number(d)}-${monthName}, ${y}`;
  }

  function getSelectedFoodLabel() {
    if (state.foodCustom.trim()) return `🍽️ ${state.foodCustom.trim()}`;
    return state.food ? `${state.food.emoji || ""} ${state.food.label}`.trim() : "";
  }

  function getSelectedDessertLabel() {
    if (state.dessertCustom.trim()) return `🍰 ${state.dessertCustom.trim()}`;
    return state.dessert ? `${state.dessert.emoji || ""} ${state.dessert.label}`.trim() : "";
  }

  function getSelectedExtrasList() {
    const list = state.extras.map((e) => `${e.emoji || ""} ${e.label}`.trim());
    if (state.extrasCustom.trim()) {
      list.push(`✨ ${state.extrasCustom.trim()}`);
    }
    return list;
  }

  function renderTicket() {
    submitErrorBox.classList.add("is-hidden");

    const extrasList = getSelectedExtrasList();
    const extrasText = extrasList.length > 0 ? extrasList.join(", ") : "Tanlanmadi";

    const rows = [
      { label: "Sana", value: formatUzbekDate(state.date) },
      { label: "Soat", value: state.time },
      { label: "Taom", value: getSelectedFoodLabel() || "-" },
      { label: "Shirinlik", value: getSelectedDessertLabel() || "-" },
      { label: "Qo'shimcha", value: extrasText }
    ];

    if (state.note) {
      rows.push({ label: "Izoh", value: state.note });
    }

    ticketDetails.innerHTML = "";
    rows.forEach((row) => {
      const wrapper = document.createElement("div");
      wrapper.className = "ticket-row";

      const dt = document.createElement("dt");
      dt.textContent = row.label;

      const dd = document.createElement("dd");
      dd.textContent = row.value;

      wrapper.appendChild(dt);
      wrapper.appendChild(dd);
      ticketDetails.appendChild(wrapper);
    });
  }

  async function submitInvitation() {
    if (state.isSending) return;
    state.isSending = true;
    sendBtn.disabled = true;
    retryBtn.disabled = true;
    sendBtn.textContent = "Yuborilmoqda... 💌";
    submitErrorBox.classList.add("is-hidden");

    const payload = {
      recipientName: cfg.recipientName,
      senderName: cfg.senderName,
      date: formatUzbekDate(state.date),
      rawDate: state.date,
      time: state.time,
      food: getSelectedFoodLabel(),
      dessert: getSelectedDessertLabel(),
      extras: getSelectedExtrasList(),
      note: state.note
    };

    try {
      const response = await fetch("/api/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) {
        throw new Error(data.error || "Server xatoligi");
      }

      sentSummary.innerHTML = `
        <strong>${formatUzbekDate(state.date)}</strong>, soat <strong>${state.time}</strong><br />
        ${payload.food} • ${payload.dessert}
      `;
      launchCelebration();
      goToStep("sent");
    } catch (err) {
      submitErrorText.textContent =
        "Xabar yuborishda xatolik yuz berdi, lekin tanlovlaring saqlanib turibdi. Qayta urinib ko'r!";
      submitErrorBox.classList.remove("is-hidden");
    } finally {
      state.isSending = false;
      sendBtn.disabled = false;
      retryBtn.disabled = false;
      sendBtn.textContent = "Yuborish 💌";
    }
  }

  sendBtn.addEventListener("click", submitInvitation);
  retryBtn.addEventListener("click", submitInvitation);

  // --- Ishga tushirish ---
  applyConfigTexts();
  initFloatingBackground();
  initDateAndTime();
  renderFoodGrid();
  renderDessertGrid();
  renderExtrasGrid();
  renderProgress();
})();
