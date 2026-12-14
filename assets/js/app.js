/* ==========================================================================
   MÓN QUÀ TẶNG ANH AN NGUYỄN — 4D 6 TRANG LỘC INTERACTION, AUDIO & LIGHTBOX
   ========================================================================== */
(function () {
  "use strict";

  const TOTAL_PAGES = 6;
  let currentPage = 1;
  let fontScale = 1;
  let isMusicPlaying = false;
  let touchStartX = 0;
  let touchStartY = 0;

  // DOM Elements
  const overlay = document.getElementById("welcomeOverlay");
  const openGiftBtn = document.getElementById("openGiftBtn");
  const audioEl = document.getElementById("bgMusic");
  const musicToggleBtn = document.getElementById("musicToggleBtn");
  const musicLabel = document.getElementById("musicLabel");
  const fontDecBtn = document.getElementById("fontDecBtn");
  const fontIncBtn = document.getElementById("fontIncBtn");
  const progressFill = document.getElementById("progressFill");

  const pages = Array.from(document.querySelectorAll(".loc-page"));
  const navTabs = Array.from(document.querySelectorAll("[data-go-page]"));
  const prevBtn = document.getElementById("prevPageBtn");
  const nextBtn = document.getElementById("nextPageBtn");
  const pageIndicator = document.getElementById("pageIndicator");

  // Lightbox Elements
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightboxImg");
  const lbCaption = document.getElementById("lightboxCaption");
  const lbClose = document.getElementById("lightboxClose");
  const lbPrev = document.getElementById("lightboxPrev");
  const lbNext = document.getElementById("lightboxNext");
  const momentCards = Array.from(document.querySelectorAll(".moment-card"));
  let currentLightboxIdx = 0;

  /* ------------------------------------------------------------------------
     Audio Playback with Gentle Fade-In
     ------------------------------------------------------------------------ */
  function updateMusicUI(playing) {
    isMusicPlaying = playing;
    if (!musicToggleBtn) return;
    musicToggleBtn.classList.toggle("is-playing", playing);
    musicToggleBtn.setAttribute("aria-pressed", String(playing));
    if (musicLabel) {
      musicLabel.textContent = playing ? "Đang phát nhạc" : "Bật nhạc";
    }
  }

  function fadeAudioIn(el, targetVol = 0.72, durationMs = 1400) {
    try {
      el.volume = 0.05;
      const steps = 20;
      const stepTime = durationMs / steps;
      const delta = (targetVol - 0.05) / steps;
      let count = 0;
      const timer = setInterval(() => {
        count += 1;
        if (count >= steps || el.paused) {
          el.volume = Math.min(targetVol, 1);
          clearInterval(timer);
        } else {
          el.volume = Math.min(targetVol, el.volume + delta);
        }
      }, stepTime);
    } catch (_) {
      el.volume = targetVol;
    }
  }

  function startMusic() {
    if (!audioEl) return;
    audioEl.loop = true;
    const playPromise = audioEl.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          fadeAudioIn(audioEl);
          updateMusicUI(true);
        })
        .catch(() => {
          updateMusicUI(false);
        });
    } else {
      fadeAudioIn(audioEl);
      updateMusicUI(true);
    }
  }

  function toggleMusic() {
    if (!audioEl) return;
    if (audioEl.paused) {
      startMusic();
    } else {
      audioEl.pause();
      updateMusicUI(false);
    }
  }

  /* ------------------------------------------------------------------------
     Welcome Gift Envelope Opening
     ------------------------------------------------------------------------ */
  if (openGiftBtn && overlay) {
    openGiftBtn.addEventListener("click", () => {
      overlay.classList.add("is-opened");
      overlay.setAttribute("aria-hidden", "true");
      startMusic();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  if (musicToggleBtn) {
    musicToggleBtn.addEventListener("click", toggleMusic);
  }

  /* ------------------------------------------------------------------------
     6 Trang Lộc 4D Page Navigation
     ------------------------------------------------------------------------ */
  function goToPage(targetPage) {
    const next = Math.max(1, Math.min(TOTAL_PAGES, Number(targetPage)));
    if (next === currentPage && pages[next - 1]?.classList.contains("is-active")) {
      return;
    }
    const isBackward = next < currentPage;
    currentPage = next;

    pages.forEach((section, idx) => {
      const pageNum = idx + 1;
      section.classList.remove("is-active", "enter-prev");
      if (pageNum === currentPage) {
        if (isBackward) section.classList.add("enter-prev");
        section.classList.add("is-active");
      }
    });

    navTabs.forEach((btn) => {
      const num = Number(btn.getAttribute("data-go-page"));
      btn.classList.toggle("is-active", num === currentPage);
      btn.setAttribute("aria-current", num === currentPage ? "page" : "false");
    });

    if (progressFill) {
      progressFill.style.width = `${(currentPage / TOTAL_PAGES) * 100}%`;
    }

    if (pageIndicator) {
      pageIndicator.innerHTML = `Trang <span>0${currentPage}</span> / 0${TOTAL_PAGES}`;
    }

    if (prevBtn) {
      prevBtn.disabled = currentPage === 1;
    }

    if (nextBtn) {
      nextBtn.disabled = currentPage === TOTAL_PAGES;
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  navTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      goToPage(btn.getAttribute("data-go-page"));
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener("click", () => goToPage(currentPage - 1));
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => goToPage(currentPage + 1));
  }

  /* ------------------------------------------------------------------------
     Font Size Accessibility (A- / A+)
     ------------------------------------------------------------------------ */
  function applyFontScale(nextScale) {
    fontScale = Math.max(0.88, Math.min(1.28, Number(nextScale.toFixed(2))));
    document.documentElement.style.setProperty("--font-scale", String(fontScale));
  }

  if (fontDecBtn) {
    fontDecBtn.addEventListener("click", () => applyFontScale(fontScale - 0.08));
  }

  if (fontIncBtn) {
    fontIncBtn.addEventListener("click", () => applyFontScale(fontScale + 0.08));
  }

  /* ------------------------------------------------------------------------
     Lightbox Gallery for Trang 4
     ------------------------------------------------------------------------ */
  function openLightbox(index) {
    if (!lightbox || !momentCards.length) return;
    currentLightboxIdx = (index + momentCards.length) % momentCards.length;
    const card = momentCards[currentLightboxIdx];
    const img = card.querySelector("img");
    const caption = card.getAttribute("data-caption") || (img ? img.alt : "");
    if (lbImg && img) {
      lbImg.src = img.src;
      lbImg.alt = caption;
    }
    if (lbCaption) {
      lbCaption.textContent = caption;
    }
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  momentCards.forEach((card, idx) => {
    card.addEventListener("click", () => openLightbox(idx));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(idx);
      }
    });
  });

  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbPrev) lbPrev.addEventListener("click", () => openLightbox(currentLightboxIdx - 1));
  if (lbNext) lbNext.addEventListener("click", () => openLightbox(currentLightboxIdx + 1));

  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  /* ------------------------------------------------------------------------
     Keyboard Arrows & Mobile Touch Swipe
     ------------------------------------------------------------------------ */
  document.addEventListener("keydown", (e) => {
    if (lightbox && lightbox.classList.contains("is-open")) {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") openLightbox(currentLightboxIdx - 1);
      if (e.key === "ArrowRight") openLightbox(currentLightboxIdx + 1);
      return;
    }
    if (overlay && !overlay.classList.contains("is-opened")) {
      if (e.key === "Enter") {
        openGiftBtn?.click();
      }
      return;
    }
    if (e.key === "ArrowRight") goToPage(currentPage + 1);
    if (e.key === "ArrowLeft") goToPage(currentPage - 1);
  });

  document.addEventListener(
    "touchstart",
    (e) => {
      if (!e.touches || e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  document.addEventListener(
    "touchend",
    (e) => {
      if (lightbox && lightbox.classList.contains("is-open")) return;
      if (overlay && !overlay.classList.contains("is-opened")) return;
      if (!e.changedTouches || e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) goToPage(currentPage + 1);
        else goToPage(currentPage - 1);
      }
    },
    { passive: true }
  );

  // Initialize Trang 1
  goToPage(1);
})();
