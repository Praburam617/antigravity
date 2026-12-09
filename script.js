/* ==========================================================================
   YOU, THROUGH MY EYES — Cinematic Storybook Interactive Controller
   ========================================================================== */

(() => {
  'use strict';

  const START_DATE_UTC = Date.UTC(2026, 10, 19); // November 19, 2026
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Dynamic Asia/Kolkata Day Counter
  function getKolkataDayCount() {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(new Date());

    const y = Number(parts.find((p) => p.type === 'year').value);
    const m = Number(parts.find((p) => p.type === 'month').value);
    const d = Number(parts.find((p) => p.type === 'day').value);
    const todayUtc = Date.UTC(y, m - 1, d);
    return Math.max(1, Math.round((todayUtc - START_DATE_UTC) / 86400000));
  }

  let currentDayCount = getKolkataDayCount();

  function getChapterLabels() {
    return [
      'Cover',
      'Ch 01 · Beginning',
      'Ch 02 · First Impression',
      'Ch 03 · Little Things',
      'Ch 04 · What I Like',
      `Ch 05 · ${currentDayCount} Days`,
      'Ch 06 · Secret',
      'Ch 07 · Getting to Know',
      'Final Page'
    ];
  }

  // DOM References
  const screens = Array.from(document.querySelectorAll('.screen'));
  const totalScreens = screens.length;
  const viewport = document.getElementById('screensViewport');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const progressDotsContainer = document.getElementById('progressDots');
  const pageCounter = document.getElementById('pageCounter');
  const topChapterLabel = document.getElementById('topChapterLabel');

  // Chapter Drawer
  const chapterMenuBtn = document.getElementById('chapterMenuBtn');
  const chapterDrawer = document.getElementById('chapterDrawer');
  const drawerClose = document.getElementById('drawerClose');
  const chapterLinks = Array.from(document.querySelectorAll('.chapter-link'));
  const drawerCh5Title = document.getElementById('drawerCh5Title');

  // Screen 01: Opening Envelope
  const openingEnvelope = document.getElementById('openingEnvelope');
  const openEnvelopeBtn = document.getElementById('openEnvelopeBtn');
  const tapToOpenCta = document.getElementById('tapToOpenCta');

  // Screen 03: Thought Bubble
  const thoughtBubbleBtn = document.getElementById('thoughtBubbleBtn');
  const boyReactionNote = document.getElementById('boyReactionNote');

  // Screen 04: Surya Siripu Sticker
  const suryaStickerBtn = document.getElementById('suryaStickerBtn');
  const suryaReply = document.getElementById('suryaReply');
  const ch3GirlLaugh = document.getElementById('ch3GirlLaugh');

  // Screen 06: Dynamic Calendar & Incoming Call
  const calDayNumber = document.getElementById('calDayNumber');
  const incomingCallCard = document.getElementById('incomingCallCard');

  // Screen 07: Secret Envelope
  const secretSealed = document.getElementById('secretSealed');
  const secretRevealed = document.getElementById('secretRevealed');
  const secretMiniEnvelope = document.getElementById('secretMiniEnvelope');
  const revealSecretBtn = document.getElementById('revealSecretBtn');
  const secretBoySvg = document.getElementById('secretBoySvg');

  // Screen 09: Read Again
  const readAgainBtn = document.getElementById('readAgainBtn');

  // Layers & Music
  const ambientLayer = document.getElementById('ambientLayer');
  const sparkleLayer = document.getElementById('sparkleLayer');
  const musicBtn = document.getElementById('musicBtn');

  // State
  let currentIndex = 0;
  let isOpeningEnvelope = false;
  let calendarTimer = null;
  let callTimer = null;

  /* ------------------------------------------------------------------------
     1. DYNAMIC DAY COUNT SYNC (ASIA/KOLKATA)
     ------------------------------------------------------------------------ */

  function syncDayCount() {
    currentDayCount = getKolkataDayCount();
    document.querySelectorAll('.js-day-count').forEach((el) => {
      el.textContent = String(currentDayCount);
    });
    if (drawerCh5Title) {
      drawerCh5Title.textContent = `These ${currentDayCount} Days`;
    }
    if (currentIndex === 5) {
      topChapterLabel.textContent = getChapterLabels()[5];
    }
  }

  /* ------------------------------------------------------------------------
     2. NAVIGATION & PROGRESS DOTS
     ------------------------------------------------------------------------ */

  function buildProgressDots() {
    progressDotsContainer.innerHTML = '';
    for (let i = 0; i < totalScreens; i += 1) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'progress-dot' + (i === 0 ? ' is-active' : '');
      dot.setAttribute('aria-label', `Go to page ${i + 1}`);
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      dot.addEventListener('click', () => goToScreen(i));
      progressDotsContainer.appendChild(dot);
    }
  }

  function updateNavUI() {
    document.body.classList.toggle('is-cover-mode', currentIndex === 0);
    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex === totalScreens - 1;
    pageCounter.textContent = `${currentIndex + 1} / ${totalScreens}`;
    topChapterLabel.textContent = getChapterLabels()[currentIndex] || '';

    const dots = progressDotsContainer.querySelectorAll('.progress-dot');
    dots.forEach((dot, idx) => {
      const active = idx === currentIndex;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    chapterLinks.forEach((link) => {
      const target = Number(link.dataset.goto);
      link.classList.toggle('is-active', target === currentIndex);
    });
  }

  function goToScreen(targetIndex) {
    const nextIdx = Math.max(0, Math.min(totalScreens - 1, targetIndex));
    if (nextIdx === currentIndex) return;

    const direction = nextIdx > currentIndex ? 'left' : 'right';
    const currentScreen = screens[currentIndex];
    const nextScreen = screens[nextIdx];

    currentScreen.classList.remove('is-active', 'is-leaving-left', 'is-leaving-right');
    currentScreen.classList.add(direction === 'left' ? 'is-leaving-left' : 'is-leaving-right');

    nextScreen.classList.remove('is-leaving-left', 'is-leaving-right');
    nextScreen.classList.add('is-active');

    const scroller = nextScreen.querySelector('.screen-scroll');
    if (scroller) scroller.scrollTop = 0;

    currentIndex = nextIdx;
    updateNavUI();
    handleScreenEnter(nextIdx);
  }

  function handleScreenEnter(index) {
    if (index === 5) {
      startCalendarAnimation();
    }
  }

  prevBtn.addEventListener('click', () => goToScreen(currentIndex - 1));
  nextBtn.addEventListener('click', () => goToScreen(currentIndex + 1));

  /* ------------------------------------------------------------------------
     3. CHAPTER DRAWER
     ------------------------------------------------------------------------ */

  function openDrawer() {
    chapterDrawer.hidden = false;
    chapterMenuBtn.setAttribute('aria-expanded', 'true');
  }

  function closeDrawer() {
    chapterDrawer.hidden = true;
    chapterMenuBtn.setAttribute('aria-expanded', 'false');
  }

  chapterMenuBtn.addEventListener('click', () => {
    if (chapterDrawer.hidden) openDrawer();
    else closeDrawer();
  });

  drawerClose.addEventListener('click', closeDrawer);
  chapterDrawer.addEventListener('click', (e) => {
    if (e.target === chapterDrawer) closeDrawer();
  });

  chapterLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const target = Number(link.dataset.goto);
      closeDrawer();
      goToScreen(target);
    });
  });

  /* ------------------------------------------------------------------------
     4. SWIPE NAVIGATION (VERTICAL-SCROLL SAFE)
     ------------------------------------------------------------------------ */

  let touchStartX = 0;
  let touchStartY = 0;
  let touchActive = false;

  viewport.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    touchActive = true;
  }, { passive: true });

  viewport.addEventListener('touchend', (e) => {
    if (!touchActive || e.changedTouches.length !== 1) return;
    touchActive = false;

    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;

    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      if (dx < 0 && currentIndex < totalScreens - 1) {
        goToScreen(currentIndex + 1);
      } else if (dx > 0 && currentIndex > 0) {
        goToScreen(currentIndex - 1);
      }
    }
  }, { passive: true });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !chapterDrawer.hidden) {
      closeDrawer();
      return;
    }
    if (!chapterDrawer.hidden) return;
    if (e.key === 'ArrowRight') goToScreen(currentIndex + 1);
    if (e.key === 'ArrowLeft') goToScreen(currentIndex - 1);
  });

  /* ------------------------------------------------------------------------
     5. SPARKLES & AMBIENT FLOATING HEARTS
     ------------------------------------------------------------------------ */

  function spawnSparkles(x, y, count = 7) {
    if (prefersReducedMotion || !sparkleLayer) return;
    const colors = ['#84243D', '#87CEEB', '#D88C9A', '#FFD6C9'];

    for (let i = 0; i < count; i += 1) {
      const sp = document.createElement('span');
      sp.className = 'tap-sparkle';
      const angle = (Math.PI * 2 * i) / count + (Math.random() * 0.4 - 0.2);
      const dist = 18 + Math.random() * 26;

      sp.style.left = `${x}px`;
      sp.style.top = `${y}px`;
      sp.style.setProperty('--tx', `${(Math.cos(angle) * dist).toFixed(1)}px`);
      sp.style.setProperty('--ty', `${(Math.sin(angle) * dist).toFixed(1)}px`);
      sp.innerHTML = `<svg viewBox="0 0 24 24" width="12" height="12"><path fill="${colors[i % colors.length]}" d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6Z"/></svg>`;

      sparkleLayer.appendChild(sp);
      setTimeout(() => sp.remove(), 650);
    }
  }

  function spawnAmbientHearts() {
    if (prefersReducedMotion || !ambientLayer) return;
    ambientLayer.innerHTML = '';
    for (let i = 0; i < 8; i += 1) {
      const heart = document.createElement('span');
      heart.className = 'ambient-heart';
      const isSky = i % 2 === 1;
      const left = 6 + (i * 12) + Math.random() * 5;
      const dur = 10 + Math.random() * 5;
      const delay = -(Math.random() * dur);
      const drift = (Math.random() * 26 - 13).toFixed(1);
      const size = 11 + Math.floor(Math.random() * 6);

      heart.style.left = `${left}%`;
      heart.style.setProperty('--dur', `${dur.toFixed(1)}s`);
      heart.style.animationDelay = `${delay.toFixed(1)}s`;
      heart.style.setProperty('--drift', `${drift}px`);
      heart.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}"><path fill="${isSky ? '#87CEEB' : '#F8BBD0'}" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`;
      ambientLayer.appendChild(heart);
    }
  }

  /* ------------------------------------------------------------------------
     6. SCREEN 01: ENVELOPE OPENING SEQUENCE
     ------------------------------------------------------------------------ */

  function triggerEnvelopeOpen(e) {
    if (isOpeningEnvelope) return;
    isOpeningEnvelope = true;

    const rect = openingEnvelope.getBoundingClientRect();
    spawnSparkles(
      e && e.clientX ? e.clientX : rect.left + rect.width / 2,
      e && e.clientY ? e.clientY : rect.top + rect.height / 2,
      10
    );

    openingEnvelope.classList.add('is-opened');
    tapToOpenCta.disabled = true;

    const waitMs = prefersReducedMotion ? 100 : 950;
    setTimeout(() => {
      goToScreen(1);
      isOpeningEnvelope = false;
      tapToOpenCta.disabled = false;
    }, waitMs);
  }

  openEnvelopeBtn.addEventListener('click', triggerEnvelopeOpen);
  tapToOpenCta.addEventListener('click', triggerEnvelopeOpen);

  /* ------------------------------------------------------------------------
     7. SCREEN 03: THOUGHT BUBBLE INTERACTION
     ------------------------------------------------------------------------ */

  if (thoughtBubbleBtn) {
    thoughtBubbleBtn.addEventListener('click', (e) => {
      thoughtBubbleBtn.classList.remove('is-bouncing');
      void thoughtBubbleBtn.offsetWidth;
      thoughtBubbleBtn.classList.add('is-bouncing');
      boyReactionNote.hidden = false;
      const rect = thoughtBubbleBtn.getBoundingClientRect();
      spawnSparkles(e.clientX || rect.left + rect.width / 2, e.clientY || rect.top + rect.height / 2, 6);
    });
  }

  /* ------------------------------------------------------------------------
     8. SCREEN 04: SURYA SIRIPU STICKER, LAUGH SOUND & CHARACTER REACTION
     ------------------------------------------------------------------------ */

  let laughAudioCtx = null;

  function playGirlGiggle() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!laughAudioCtx) laughAudioCtx = new AudioCtx();
      if (laughAudioCtx.state === 'suspended') {
        laughAudioCtx.resume();
      }

      const now = laughAudioCtx.currentTime;
      // Cute 5-syllable playful giggle cadence ("ha-ha-hi-hi-hee!")
      const syllables = [
        { offset: 0.00, startFreq: 560, endFreq: 690, dur: 0.11 },
        { offset: 0.13, startFreq: 620, endFreq: 760, dur: 0.11 },
        { offset: 0.26, startFreq: 680, endFreq: 830, dur: 0.12 },
        { offset: 0.40, startFreq: 720, endFreq: 880, dur: 0.11 },
        { offset: 0.54, startFreq: 780, endFreq: 960, dur: 0.16 }
      ];

      syllables.forEach((s) => {
        const t0 = now + s.offset;
        const osc1 = laughAudioCtx.createOscillator();
        const osc2 = laughAudioCtx.createOscillator();
        const filter = laughAudioCtx.createBiquadFilter();
        const gain = laughAudioCtx.createGain();

        osc1.type = 'sine';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(s.startFreq, t0);
        osc1.frequency.exponentialRampToValueAtTime(s.endFreq, t0 + s.dur * 0.65);
        osc1.frequency.exponentialRampToValueAtTime(s.startFreq * 0.95, t0 + s.dur);

        osc2.frequency.setValueAtTime(s.startFreq * 2, t0);
        osc2.frequency.exponentialRampToValueAtTime(s.endFreq * 1.95, t0 + s.dur * 0.65);

        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1150, t0);
        filter.Q.setValueAtTime(1.8, t0);

        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.exponentialRampToValueAtTime(0.18, t0 + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + s.dur);

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(laughAudioCtx.destination);

        osc1.start(t0);
        osc2.start(t0);
        osc1.stop(t0 + s.dur + 0.02);
        osc2.stop(t0 + s.dur + 0.02);
      });
    } catch {
      // Ignore audio errors if blocked by browser policy
    }
  }

  suryaStickerBtn.addEventListener('click', (e) => {
    playGirlGiggle();

    suryaStickerBtn.classList.remove('is-bouncing');
    void suryaStickerBtn.offsetWidth;
    suryaStickerBtn.classList.add('is-bouncing');

    const suryaLaughVisual = document.getElementById('suryaLaughVisual');
    if (suryaLaughVisual) {
      suryaLaughVisual.hidden = false;
      suryaLaughVisual.classList.remove('is-laughing');
      void suryaLaughVisual.offsetWidth;
      suryaLaughVisual.classList.add('is-laughing');
    }

    if (ch3GirlLaugh) {
      const laughHead = ch3GirlLaugh.querySelector('.girl-laugh-head');
      if (laughHead) {
        laughHead.classList.remove('is-laughing');
        void laughHead.offsetWidth;
        laughHead.classList.add('is-laughing');
      }
    }

    suryaReply.hidden = false;
    suryaStickerBtn.setAttribute('aria-expanded', 'true');

    const rect = suryaStickerBtn.getBoundingClientRect();
    spawnSparkles(e.clientX || rect.left + rect.width / 2, e.clientY || rect.top + rect.height / 2, 9);
  });

  /* ------------------------------------------------------------------------
     9. SCREEN 06: DYNAMIC CALENDAR COUNT-UP & INCOMING CALL
     ------------------------------------------------------------------------ */

  function startCalendarAnimation() {
    if (calendarTimer) clearInterval(calendarTimer);
    if (callTimer) clearTimeout(callTimer);

    syncDayCount();
    const targetDay = currentDayCount;
    incomingCallCard.classList.remove('is-complete');

    if (prefersReducedMotion) {
      calDayNumber.textContent = String(targetDay);
      incomingCallCard.classList.add('is-complete');
      return;
    }

    let day = 1;
    calDayNumber.textContent = '1';

    const stepMs = Math.max(25, Math.floor(900 / targetDay));
    calendarTimer = setInterval(() => {
      day += 1;
      calDayNumber.textContent = String(day);
      if (day >= targetDay) {
        clearInterval(calendarTimer);
        calendarTimer = null;
      }
    }, stepMs);

    callTimer = setTimeout(() => {
      incomingCallCard.classList.add('is-complete');
    }, 1100);
  }

  /* ------------------------------------------------------------------------
     10. SCREEN 07: SECRET ENVELOPE REVEAL
     ------------------------------------------------------------------------ */

  revealSecretBtn.addEventListener('click', (e) => {
    const rect = revealSecretBtn.getBoundingClientRect();
    spawnSparkles(e.clientX || rect.left + rect.width / 2, e.clientY || rect.top + rect.height / 2, 9);

    if (secretBoySvg) secretBoySvg.classList.add('is-nervous');
    secretMiniEnvelope.classList.add('is-opening');
    revealSecretBtn.disabled = true;

    const waitMs = prefersReducedMotion ? 80 : 480;
    setTimeout(() => {
      secretSealed.hidden = true;
      secretRevealed.hidden = false;
      revealSecretBtn.disabled = false;
    }, waitMs);
  });

  /* ------------------------------------------------------------------------
     11. SCREEN 09: READ AGAIN (FULL RESET)
     ------------------------------------------------------------------------ */

  function resetExperience(e) {
    const rect = readAgainBtn.getBoundingClientRect();
    spawnSparkles(e && e.clientX ? e.clientX : rect.left + rect.width / 2, e && e.clientY ? e.clientY : rect.top + rect.height / 2, 8);

    isOpeningEnvelope = false;
    openingEnvelope.classList.remove('is-opened');
    tapToOpenCta.disabled = false;

    if (boyReactionNote) boyReactionNote.hidden = true;

    suryaReply.hidden = true;
    const suryaLaughVisual = document.getElementById('suryaLaughVisual');
    if (suryaLaughVisual) suryaLaughVisual.hidden = true;
    suryaStickerBtn.setAttribute('aria-expanded', 'false');
    suryaStickerBtn.classList.remove('is-bouncing');

    if (calendarTimer) clearInterval(calendarTimer);
    if (callTimer) clearTimeout(callTimer);
    calDayNumber.textContent = '1';
    incomingCallCard.classList.remove('is-complete');

    if (secretBoySvg) secretBoySvg.classList.remove('is-nervous');
    secretMiniEnvelope.classList.remove('is-opening');
    secretSealed.hidden = false;
    secretRevealed.hidden = true;

    goToScreen(0);
  }

  readAgainBtn.addEventListener('click', resetExperience);

  /* ------------------------------------------------------------------------
     12. OPTIONAL BACKGROUND MUSIC (HIDDEN IF NO AUDIO FILE)
     ------------------------------------------------------------------------ */

  const OPTIONAL_AUDIO_SRC = '';

  function initOptionalMusic() {
    if (!OPTIONAL_AUDIO_SRC) return;
    const audio = new Audio(OPTIONAL_AUDIO_SRC);
    audio.loop = true;
    audio.volume = 0.35;
    musicBtn.hidden = false;

    musicBtn.addEventListener('click', () => {
      if (audio.paused) {
        audio.play().then(() => {
          musicBtn.classList.add('is-playing');
          musicBtn.setAttribute('aria-pressed', 'true');
        }).catch(() => {});
      } else {
        audio.pause();
        musicBtn.classList.remove('is-playing');
        musicBtn.setAttribute('aria-pressed', 'false');
      }
    });
  }

  /* ------------------------------------------------------------------------
     INIT & AUTO-UPDATE ON DATE CHANGE
     ------------------------------------------------------------------------ */

  syncDayCount();
  buildProgressDots();
  updateNavUI();
  spawnAmbientHearts();
  initOptionalMusic();

  setInterval(syncDayCount, 30000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) syncDayCount();
  });
})();
