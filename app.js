(() => {
  const slides = Array.from(document.querySelectorAll('.slide'));
  const totalSlides = slides.length;

  const progressFill = document.getElementById('progressFill');
  const slideCounter = document.getElementById('slideCounter');
  const slideDots = document.getElementById('slideDots');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');

  const notesBtn = document.getElementById('notesBtn');
  const notesDrawer = document.getElementById('notesDrawer');
  const closeNotesBtn = document.getElementById('closeNotesBtn');
  const notesSlideLabel = document.getElementById('notesSlideLabel');
  const notesBody = document.getElementById('notesBody');

  const overviewBtn = document.getElementById('overviewBtn');
  const overviewModal = document.getElementById('overviewModal');
  const closeOverviewBtn = document.getElementById('closeOverviewBtn');
  const overviewGrid = document.getElementById('overviewGrid');

  const fullscreenBtn = document.getElementById('fullscreenBtn');
  const timerBtn = document.getElementById('timerBtn');
  const timerDisplay = document.getElementById('timerDisplay');
  const toastEl = document.getElementById('toast');

  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const closeLightboxBtn = document.getElementById('closeLightboxBtn');

  let currentIndex = 0;
  let toastTimeout = null;

  // Timer state
  let timerSeconds = 0;
  let timerInterval = null;

  function pad(num) {
    return String(num).padStart(2, '0');
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2400);
  }

  function buildDotsAndOverview() {
    slideDots.innerHTML = '';
    overviewGrid.innerHTML = '';

    slides.forEach((slide, idx) => {
      // Bottom indicator dots
      const dot = document.createElement('button');
      dot.className = 'dot-btn';
      dot.setAttribute('aria-label', `Đi tới slide ${idx + 1}`);
      dot.title = slide.dataset.title || `Slide ${idx + 1}`;
      dot.addEventListener('click', () => goToSlide(idx));
      slideDots.appendChild(dot);

      // Overview modal card
      const card = document.createElement('button');
      card.className = 'overview-card';
      card.innerHTML = `
        <div class="overview-num">SLIDE ${pad(idx + 1)}</div>
        <div class="overview-title">${slide.dataset.title || ''}</div>
        <div class="overview-kicker">${slide.dataset.kicker || ''}</div>
      `;
      card.addEventListener('click', () => {
        goToSlide(idx);
        toggleOverview(false);
      });
      overviewGrid.appendChild(card);
    });
  }

  function updateUI() {
    const dots = slideDots.querySelectorAll('.dot-btn');
    const overviewCards = overviewGrid.querySelectorAll('.overview-card');

    slides.forEach((slide, idx) => {
      slide.classList.remove('active', 'prev-exit');
      if (idx === currentIndex) {
        slide.classList.add('active');
        slide.scrollTop = 0;
      } else if (idx < currentIndex) {
        slide.classList.add('prev-exit');
      }
    });

    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === currentIndex);
    });

    overviewCards.forEach((card, idx) => {
      card.classList.toggle('current', idx === currentIndex);
    });

    const progressPct = ((currentIndex + 1) / totalSlides) * 100;
    progressFill.style.width = `${progressPct}%`;
    slideCounter.textContent = `${pad(currentIndex + 1)} / ${pad(totalSlides)}`;

    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex === totalSlides - 1;

    // Update speaker notes
    const activeSlide = slides[currentIndex];
    notesSlideLabel.textContent = `Slide ${pad(currentIndex + 1)}`;
    notesBody.textContent = activeSlide.dataset.notes || 'Không có ghi chú cho slide này.';
  }

  function goToSlide(targetIndex) {
    const clamped = Math.max(0, Math.min(totalSlides - 1, targetIndex));
    if (clamped === currentIndex) return;
    currentIndex = clamped;
    updateUI();
  }

  function nextSlide() {
    if (currentIndex < totalSlides - 1) {
      goToSlide(currentIndex + 1);
    }
  }

  function prevSlide() {
    if (currentIndex > 0) {
      goToSlide(currentIndex - 1);
    }
  }

  function toggleNotes(forceState) {
    const willOpen = typeof forceState === 'boolean'
      ? forceState
      : !notesDrawer.classList.contains('open');
    notesDrawer.classList.toggle('open', willOpen);
    notesBtn.classList.toggle('active', willOpen);
  }

  function toggleOverview(forceState) {
    const willOpen = typeof forceState === 'boolean'
      ? forceState
      : !overviewModal.classList.contains('open');
    overviewModal.classList.toggle('open', willOpen);
    overviewBtn.classList.toggle('active', willOpen);
  }

  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        fullscreenBtn.classList.add('active');
      } else {
        await document.exitFullscreen();
        fullscreenBtn.classList.remove('active');
      }
    } catch {
      showToast('Trình duyệt nhúng hiện không hỗ trợ toàn màn hình.');
    }
  }

  function toggleTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
      timerBtn.classList.remove('running');
      return;
    }
    timerBtn.classList.add('running');
    timerInterval = setInterval(() => {
      timerSeconds += 1;
      const mins = Math.floor(timerSeconds / 60);
      const secs = timerSeconds % 60;
      timerDisplay.textContent = `${pad(mins)}:${pad(secs)}`;
    }, 1000);
  }

  function resetTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    timerSeconds = 0;
    timerDisplay.textContent = '00:00';
    timerBtn.classList.remove('running');
    showToast('Đã đặt lại đồng hồ thuyết trình');
  }

  // Philosophy tabs (Slide 04)
  function initTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn[data-tab]');
    tabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.dataset.tab;
        const parentSlide = btn.closest('.slide');
        parentSlide.querySelectorAll('.tab-btn[data-tab]').forEach((b) => b.classList.remove('active'));
        parentSlide.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        const panel = parentSlide.querySelector(`#${targetId}`);
        if (panel) panel.classList.add('active');
      });
    });
  }

  // Surplus value interactive bar (Slide 07)
  function initSurplusDemo() {
    const buttons = document.querySelectorAll('.tab-btn[data-surplus]');
    const barNecessary = document.getElementById('barNecessary');
    const barSurplus = document.getElementById('barSurplus');
    const explain = document.getElementById('surplusExplain');

    const scenarios = {
      base: {
        necPct: 50,
        surPct: 50,
        necText: 'Tất yếu: 4h (v)',
        surText: "Thặng dư: 4h (m) • m' = 100%",
        desc: 'Người công nhân chỉ cần 4 giờ để tạo ra giá trị ngang bằng tiền lương (v), 4 giờ còn lại tạo ra giá trị thặng dư (m) cho nhà tư bản.'
      },
      absolute: {
        necPct: 40,
        surPct: 60,
        necText: 'Tất yếu: 4h (v)',
        surText: "Thặng dư: 6h (m) • m' = 150%",
        desc: 'Giá trị thặng dư tuyệt đối: Giữ nguyên thời gian lao động tất yếu (4h) nhưng kéo dài ngày lao động lên 10h (hoặc tăng cường độ lao động).'
      },
      relative: {
        necPct: 31.25,
        surPct: 68.75,
        necText: 'Tất yếu: 2.5h',
        surText: "Thặng dư: 5.5h (m) • m' = 220%",
        desc: 'Giá trị thặng dư tương đối: Giữ nguyên ngày lao động 8h, nhờ tăng năng suất lao động xã hội làm giảm giá trị sức lao động → rút ngắn thời gian tất yếu xuống 2.5h.'
      }
    };

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.surplus;
        const data = scenarios[mode];
        if (!data) return;

        buttons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        barNecessary.style.width = `${data.necPct}%`;
        barSurplus.style.width = `${data.surPct}%`;
        barNecessary.textContent = data.necText;
        barSurplus.textContent = data.surText;
        explain.textContent = data.desc;
      });
    });
  }

  // Q&A Accordion (Slide 20)
  function initAccordion() {
    document.querySelectorAll('.qa-trigger').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const item = trigger.closest('.qa-item');
        item.classList.toggle('open');
      });
    });
  }

  // Interactive Mini-Quiz (Slide 20)
  function initQuiz() {
    document.querySelectorAll('.quiz-q').forEach((qEl) => {
      const opts = qEl.querySelectorAll('.quiz-opt');
      const feedback = qEl.querySelector('.quiz-feedback');
      opts.forEach((btn) => {
        btn.addEventListener('click', () => {
          const isCorrect = btn.dataset.correct === 'true';
          opts.forEach((o) => {
            o.disabled = true;
            if (o.dataset.correct === 'true') o.classList.add('correct');
          });
          if (!isCorrect) btn.classList.add('wrong');
          if (feedback) {
            feedback.textContent = isCorrect
              ? `✓ Chính xác! ${btn.dataset.explain || ''}`
              : `✕ Chưa đúng. ${qEl.dataset.answerNote || ''}`;
            feedback.style.color = isCorrect ? '#15803D' : '#B91C1C';
          }
        });
      });
    });
  }

  // Image Lightbox (Click .visual-frame to enlarge)
  function closeLightbox() {
    if (lightboxModal) lightboxModal.classList.remove('open');
  }

  function initLightbox() {
    if (!lightboxModal || !lightboxImg) return;

    document.querySelectorAll('.visual-frame').forEach((frame) => {
      frame.addEventListener('click', () => {
        const img = frame.querySelector('img');
        const cap = frame.querySelector('.visual-caption');
        if (!img) return;
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt || '';
        lightboxCaption.textContent = cap ? cap.textContent.trim() : img.alt || '';
        lightboxModal.classList.add('open');
      });
    });

    if (closeLightboxBtn) closeLightboxBtn.addEventListener('click', closeLightbox);
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) closeLightbox();
    });
  }

  // Subtle 3D perspective tilt on .visual-frame (desktop fine pointers only)
  function initTiltEffect() {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFinePointer || prefersReduced) return;

    document.querySelectorAll('.visual-frame').forEach((frame) => {
      frame.addEventListener('mousemove', (e) => {
        const rect = frame.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        frame.style.setProperty('--ry', `${(x * 7).toFixed(2)}deg`);
        frame.style.setProperty('--rx', `${(-y * 6).toFixed(2)}deg`);
      });

      frame.addEventListener('mouseleave', () => {
        frame.style.setProperty('--ry', '0deg');
        frame.style.setProperty('--rx', '0deg');
      });
    });
  }

  // Touch swipe for mobile/tablet
  function initTouchSwipe() {
    let startX = 0;
    let startY = 0;
    const viewport = document.getElementById('slidesViewport');

    viewport.addEventListener('touchstart', (e) => {
      startX = e.changedTouches[0].clientX;
      startY = e.changedTouches[0].clientY;
    }, { passive: true });

    viewport.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        if (dx < 0) nextSlide();
        else prevSlide();
      }
    }, { passive: true });
  }

  // Event bindings
  prevBtn.addEventListener('click', prevSlide);
  nextBtn.addEventListener('click', nextSlide);

  document.querySelectorAll('[data-goto]').forEach((el) => {
    el.addEventListener('click', () => {
      const idx = Number(el.dataset.goto);
      if (!Number.isNaN(idx)) goToSlide(idx);
    });
  });

  notesBtn.addEventListener('click', () => toggleNotes());
  closeNotesBtn.addEventListener('click', () => toggleNotes(false));

  overviewBtn.addEventListener('click', () => toggleOverview());
  closeOverviewBtn.addEventListener('click', () => toggleOverview(false));
  overviewModal.addEventListener('click', (e) => {
    if (e.target === overviewModal) toggleOverview(false);
  });

  fullscreenBtn.addEventListener('click', toggleFullscreen);
  document.addEventListener('fullscreenchange', () => {
    fullscreenBtn.classList.toggle('active', Boolean(document.fullscreenElement));
  });

  timerBtn.addEventListener('click', toggleTimer);
  timerBtn.addEventListener('dblclick', resetTimer);

  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    if (e.key === 'Escape') {
      closeLightbox();
      toggleOverview(false);
      toggleNotes(false);
      return;
    }

    if (overviewModal.classList.contains('open') || (lightboxModal && lightboxModal.classList.contains('open'))) return;

    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowDown':
      case 'PageDown':
        e.preventDefault();
        nextSlide();
        break;
      case ' ':
        if (document.activeElement.tagName !== 'BUTTON') {
          e.preventDefault();
          nextSlide();
        }
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
      case 'PageUp':
        e.preventDefault();
        prevSlide();
        break;
      case 'Home':
        e.preventDefault();
        goToSlide(0);
        break;
      case 'End':
        e.preventDefault();
        goToSlide(totalSlides - 1);
        break;
      case 'n':
      case 'N':
        toggleNotes();
        break;
      case 'g':
      case 'G':
      case 'o':
      case 'O':
        toggleOverview();
        break;
      case 'f':
      case 'F':
        toggleFullscreen();
        break;
    }
  });

  // Init
  buildDotsAndOverview();
  initTabs();
  initSurplusDemo();
  initAccordion();
  initQuiz();
  initLightbox();
  initTiltEffect();
  initTouchSwipe();
  updateUI();
})();
