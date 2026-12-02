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
});
