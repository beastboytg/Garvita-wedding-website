/* ====================================================================================================
   GARVITA & UTKARSH WEDDING INVITATION — INTRO VIDEO & HERO TRANSITION
==================================================================================================== */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const overlay = document.getElementById('introOverlay');
  const stage   = document.getElementById('introStage');
  const video   = document.getElementById('introVideo');
  const skipBtn = document.getElementById('skipBtn');
  const petalsContainer = document.getElementById('heroPetals');

  if (!overlay || !stage || !video || !skipBtn) return;

  let isFinished = false;

  // Populate subtle floating golden petals in the hero section
  function initHeroPetals() {
    if (!petalsContainer || petalsContainer.childElementCount > 0) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const petalCount = 14;
    for (let i = 0; i < petalCount; i++) {
      const petal = document.createElement('span');
      petal.className = 'hero-petal';
      petal.style.left = `${Math.random() * 92 + 4}%`;
      petal.style.animationDuration = `${Math.random() * 5 + 7}s`;
      petal.style.animationDelay = `${Math.random() * 6}s`;
      petal.style.setProperty('--drift', `${(Math.random() - 0.35) * 80}px`);
      petal.style.setProperty('--spin', `${Math.random() * 360 + 180}deg`);
      petal.style.transform = `scale(${Math.random() * 0.45 + 0.65})`;
      petalsContainer.appendChild(petal);
    }
  }

  function revealHero() {
    if (isFinished) return;
    isFinished = true;

    overlay.setAttribute('data-state', 'fading');
    video.pause();
    document.body.classList.remove('is-intro-locked');
    initHeroPetals();

    setTimeout(() => {
      overlay.setAttribute('data-state', 'done');
    }, 900);
  }

  function startIntroVideo() {
    if (isFinished || overlay.getAttribute('data-state') === 'playing') return;

    overlay.setAttribute('data-state', 'playing');
    video.currentTime = 0;

    // Play with audio (allowed because this is triggered directly by user tap/click)
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Fallback: if unmuted playback is blocked by browser policy, play muted
        video.muted = true;
        video.play().catch(revealHero);
      });
    }
  }

  // Click or tap anywhere on the intro screen to start the video
  stage.addEventListener('click', startIntroVideo);
  stage.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      startIntroVideo();
    }
  });

  // Skip button at top-right goes directly to the hero section
  skipBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    revealHero();
  });

  // Automatically transition to hero when the video finishes
  video.addEventListener('ended', revealHero, { once: true });

  // =================================================================
  // BARAAT HORSE & CHARIOT SCROLL ANIMATION (Half-Page Section)
  // =================================================================
  const baraatSection = document.getElementById('baraatSection');
  const baraatRig     = document.getElementById('baraatRig');
  const baraatBg      = document.getElementById('baraatBg');
  const flowerTrail   = document.getElementById('baraatFlowerTrail');

  // Build real transparent flower trail under the chariot section
  const trailFlowers = [];
  if (flowerTrail) {
    const flowerImgs = [
      'images/f-marigold.webp',
      'images/f-blush.webp',
      'images/f-lilac.webp'
    ];
    const count = 14;
    for (let i = 0; i < count; i++) {
      const pct = 4 + (i / (count - 1)) * 90;
      const src = flowerImgs[i % flowerImgs.length];
      const el = document.createElement('img');
      el.className = 'trail-flower';
      el.src = src;
      el.alt = '';
      el.draggable = false;
      el.style.left = `${pct}%`;
      el.dataset.threshold = (1 - i / (count - 1)).toFixed(3);
      flowerTrail.appendChild(el);
      trailFlowers.push(el);
    }
  }

  if (baraatSection && baraatRig && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let ticking = false;

    function updateBaraatScroll() {
      ticking = false;
      const rect = baraatSection.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;

      // Progress 0 when section enters bottom of viewport -> 1 when it leaves top
      const total = vh + rect.height;
      const raw = (vh - rect.top) / total;
      const progress = Math.max(0, Math.min(1, raw));

      // Glide chariot from completely off-screen right (+240%) to completely off-screen left (-240%)
      const xPercent = 240 - progress * 480;
      baraatRig.style.transform = `translate3d(${xPercent.toFixed(2)}%, 0, 0)`;

      // Fade in SVG flowers under the chariot as it moves right-to-left
      trailFlowers.forEach((flower) => {
        const threshold = parseFloat(flower.dataset.threshold || '0');
        if (progress >= threshold * 0.85) {
          flower.classList.add('is-bloomed');
        } else {
          flower.classList.remove('is-bloomed');
        }
      });

      // Subtle vertical parallax on the section 2 background
      if (baraatBg) {
        const bgY = (progress - 0.5) * -28;
        baraatBg.style.transform = `translate3d(0, ${bgY.toFixed(1)}px, 0)`;
      }
    }

    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateBaraatScroll);
      }
    }, { passive: true });

    updateBaraatScroll();
  }

  // =================================================================
  // SCRATCH CARD REVEAL (8th February 2027)
  // =================================================================
  const scratchCanvas = document.getElementById('scratchCanvas');
  const scratchFrame  = document.getElementById('scratchCardFrame');
  const scratchStage  = document.getElementById('scratchStage');

  if (scratchCanvas && scratchFrame) {
    const ctx = scratchCanvas.getContext('2d', { willReadFrequently: true });
    let isDrawing = false;
    let isRevealed = false;
    let strokeCount = 0;
    let scratchedDistance = 0;
    let lastPos = null;

    function initScratchFoil() {
      const rect = scratchFrame.getBoundingClientRect();
      const w = Math.round(rect.width) || 320;
      const h = Math.round(rect.height) || 176;
      scratchCanvas.width = w;
      scratchCanvas.height = h;

      const foilImg = new Image();
      foilImg.onload = () => {
        ctx.globalCompositeOperation = 'source-over';
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(foilImg, 0, 0, w, h);
      };
      foilImg.onerror = () => {
        // Fallback metallic gold gradient if image fails to load
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, '#E2C98F');
        grad.addColorStop(0.5, '#C5A059');
        grad.addColorStop(1, '#9E7735');
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      };
      foilImg.src = 'images/scratch_card_plain.png';
    }

    function getPos(e) {
      const rect = scratchCanvas.getBoundingClientRect();
      const touch = e.touches && e.touches[0] ? e.touches[0] : (e.changedTouches && e.changedTouches[0] ? e.changedTouches[0] : e);
      return {
        x: touch.clientX - rect.left,
        y: touch.clientY - rect.top
      };
    }

    function revealScratchCard() {
      if (isRevealed) return;
      isRevealed = true;
      isDrawing = false;
      scratchFrame.classList.add('is-started', 'is-revealed');
      if (scratchStage) scratchStage.classList.add('is-revealed');
      scratchCanvas.style.opacity = '0';
      scratchCanvas.style.pointerEvents = 'none';
    }

    function scratchAt(e) {
      if (!isDrawing || isRevealed) return;
      scratchFrame.classList.add('is-started');
      const pos = getPos(e);

      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 18, 0, Math.PI * 2);
      ctx.fill();

      if (lastPos) {
        scratchedDistance += Math.hypot(pos.x - lastPos.x, pos.y - lastPos.y);
        // Connect consecutive points smoothly so fast swipes don't leave gaps
        ctx.lineWidth = 36;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(lastPos.x, lastPos.y);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
      }
      lastPos = pos;
      strokeCount++;

      // Auto-complete reveal after a satisfying scratch (~420px dragged)
      if (scratchedDistance >= 420) {
        revealScratchCard();
      }
    }

    scratchCanvas.addEventListener('mousedown', (e) => {
      isDrawing = true;
      lastPos = null;
      scratchAt(e);
    });
    window.addEventListener('mousemove', scratchAt);
    window.addEventListener('mouseup', () => {
      isDrawing = false;
      lastPos = null;
    });

    scratchCanvas.addEventListener('touchstart', (e) => {
      isDrawing = true;
      lastPos = null;
      scratchAt(e);
    }, { passive: true });
    scratchCanvas.addEventListener('touchmove', (e) => {
      if (isDrawing) {
        e.preventDefault();
        scratchAt(e);
      }
    }, { passive: false });
    scratchCanvas.addEventListener('touchend', () => {
      isDrawing = false;
      lastPos = null;
    });

    initScratchFoil();
  }

  // =================================================================
  // LIVE COUNTDOWN TIMER (8th February 2027, 7:00 PM IST)
  // =================================================================
  const cdDays    = document.getElementById('cd-days');
  const cdHours   = document.getElementById('cd-hours');
  const cdMinutes = document.getElementById('cd-minutes');
  const cdSeconds = document.getElementById('cd-seconds');

  if (cdDays && cdHours && cdMinutes && cdSeconds) {
    const targetDate = new Date('2027-02-08T19:00:00+05:30').getTime();

    function updateCountdown() {
      const diff = targetDate - Date.now();
      if (diff <= 0) {
        cdDays.textContent = '00';
        cdHours.textContent = '00';
        cdMinutes.textContent = '00';
        cdSeconds.textContent = '00';
        return;
      }

      const totalSeconds = Math.floor(diff / 1000);
      const d = Math.floor(totalSeconds / 86400);
      const h = Math.floor((totalSeconds % 86400) / 3600);
      const m = Math.floor((totalSeconds % 3600) / 60);
      const s = totalSeconds % 60;

      cdDays.textContent    = String(d).padStart(2, '0');
      cdHours.textContent   = String(h).padStart(2, '0');
      cdMinutes.textContent = String(m).padStart(2, '0');
      cdSeconds.textContent = String(s).padStart(2, '0');
    }

    updateCountdown();
    setInterval(updateCountdown, 250);
  }
});
