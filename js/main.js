'use strict';

// Configurable target date/time for the live expo countdown (local time)
const EXPO_DATE = '2027-08-15T11:00:00';

const padTwoDigits = (value) => String(Math.max(0, value)).padStart(2, '0');

function initCountdown() {
  const timerEl = document.getElementById('countdown-timer');
  const daysEl = document.getElementById('countdown-days');
  const hoursEl = document.getElementById('countdown-hours');
  const minutesEl = document.getElementById('countdown-minutes');
  const secondsEl = document.getElementById('countdown-seconds');
  const statusEl = document.getElementById('countdown-status');

  if (!timerEl || !daysEl || !hoursEl || !minutesEl || !secondsEl) {
    return null;
  }

  const targetTime = new Date(EXPO_DATE).getTime();
  let intervalId = null;

  const renderZerosAndStatus = () => {
    daysEl.textContent = '00';
    hoursEl.textContent = '00';
    minutesEl.textContent = '00';
    secondsEl.textContent = '00';
    timerEl.classList.add('is-live');
    if (statusEl) {
      statusEl.textContent = 'Event is Live / Date TBA';
      statusEl.hidden = false;
    }
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
  };

  if (Number.isNaN(targetTime)) {
    renderZerosAndStatus();
    return null;
  }

  const updateCountdown = () => {
    const distance = targetTime - Date.now();

    if (distance <= 0) {
      renderZerosAndStatus();
      return;
    }

    const totalSeconds = Math.floor(distance / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    daysEl.textContent = padTwoDigits(days);
    hoursEl.textContent = padTwoDigits(hours);
    minutesEl.textContent = padTwoDigits(minutes);
    secondsEl.textContent = padTwoDigits(seconds);
    timerEl.classList.remove('is-live');
    if (statusEl) {
      statusEl.hidden = true;
    }
  };

  updateCountdown();
  if (targetTime > Date.now()) {
    intervalId = setInterval(updateCountdown, 1000);
  }

  return intervalId;
}

function initExpoFilters() {
  const filterBtns = document.querySelectorAll('.expo-filter-btn');
  const expoGrid = document.getElementById('expo-grid');
  const expoCards = document.querySelectorAll('#expo-grid .expo-card');
  const expoCtaCard = document.querySelector('#expo-grid .expo-cta-card');
  const countEl = document.getElementById('expo-count');

  if (!filterBtns.length || !expoCards.length) return;

  const totalCount = expoCards.length;

  const applyFilter = (selectedFilter, triggerAnimation = false) => {
    let visibleCount = 0;

    if (expoGrid && triggerAnimation) {
      expoGrid.classList.remove('is-filtered');
      void expoGrid.offsetWidth;
      expoGrid.classList.add('is-filtered');
    }

    expoCards.forEach((card) => {
      const category = card.getAttribute('data-category');
      const shouldShow = selectedFilter === 'all' || category === selectedFilter;
      card.classList.toggle('is-hidden', !shouldShow);
      if (shouldShow) {
        visibleCount += 1;
        if (triggerAnimation) card.classList.add('is-revealed');
      }
    });

    if (expoCtaCard) {
      const showCta = selectedFilter === 'all';
      expoCtaCard.classList.toggle('is-hidden', !showCta);
      if (showCta && triggerAnimation) expoCtaCard.classList.add('is-revealed');
    }

    filterBtns.forEach((btn) => {
      const isActive = btn.getAttribute('data-filter') === selectedFilter;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });

    if (countEl) {
      countEl.textContent = `Showing ${visibleCount} of ${totalCount} Pavilions`;
    }
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filterValue = btn.getAttribute('data-filter') || 'all';
      applyFilter(filterValue, true);
    });
  });

  applyFilter('all', false);
}

function initGalleryFilters() {
  const filterBtns = document.querySelectorAll('.gallery-filter-btn');
  const galleryGrid = document.getElementById('gallery-grid');
  const galleryItems = document.querySelectorAll('#gallery-grid .gallery-item');

  if (!filterBtns.length || !galleryItems.length) return;

  const applyFilter = (selectedFilter, triggerAnimation = false) => {
    if (galleryGrid && triggerAnimation) {
      galleryGrid.classList.remove('is-filtered');
      void galleryGrid.offsetWidth;
      galleryGrid.classList.add('is-filtered');
    }

    galleryItems.forEach((item) => {
      const category = item.getAttribute('data-gallery-cat');
      const shouldShow = selectedFilter === 'all' || category === selectedFilter;
      item.classList.toggle('is-hidden', !shouldShow);
      if (shouldShow && triggerAnimation) item.classList.add('is-revealed');
    });

    filterBtns.forEach((btn) => {
      const isActive = btn.getAttribute('data-gallery-filter') === selectedFilter;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filterValue = btn.getAttribute('data-gallery-filter') || 'all';
      applyFilter(filterValue, true);
    });
  });

  applyFilter('all', false);
}

function initImageFallbacks() {
  const images = document.querySelectorAll('.logo-img, .leader-photo, .cert-img, .gallery-img');
  images.forEach((img) => {
    const revealImage = () => {
      if (img.naturalWidth > 0) {
        img.classList.add('is-loaded');
      } else {
        img.classList.remove('is-loaded');
      }
    };

    if (img.complete) {
      revealImage();
    } else {
      img.addEventListener('load', revealImage, { once: true });
      img.addEventListener('error', () => {
        img.classList.remove('is-loaded');
      }, { once: true });
    }
  });
}

function initCertLightbox() {
  const lightbox = document.getElementById('cert-lightbox');
  const closeBtn = document.getElementById('cert-lightbox-close');
  const prevBtn = document.getElementById('cert-lightbox-prev');
  const nextBtn = document.getElementById('cert-lightbox-next');
  const lightboxImg = document.getElementById('cert-lightbox-img');
  const lightboxFallback = document.getElementById('cert-lightbox-fallback');
  const lightboxYear = document.getElementById('cert-lightbox-year');
  const lightboxIssuer = document.getElementById('cert-lightbox-issuer');
  const lightboxCounter = document.getElementById('cert-lightbox-counter');
  const lightboxTitle = document.getElementById('cert-lightbox-title');
  const fallbackYear = document.getElementById('cert-fallback-year');
  const fallbackIssuer = document.getElementById('cert-fallback-issuer');
  const fallbackTitle = document.getElementById('cert-fallback-title');
  const certCards = Array.from(document.querySelectorAll('.cert-card'));

  if (!lightbox || !closeBtn || !certCards.length) return;

  let currentIndex = -1;

  const showFallback = (year, issuer, title) => {
    if (!lightboxImg || !lightboxFallback) return;
    lightboxImg.hidden = true;
    lightboxImg.removeAttribute('src');
    lightboxImg.alt = '';
    if (fallbackYear) fallbackYear.textContent = year;
    if (fallbackIssuer) fallbackIssuer.textContent = issuer;
    if (fallbackTitle) fallbackTitle.textContent = title;
    lightboxFallback.hidden = false;
  };

  const renderCertificate = (index) => {
    const total = certCards.length;
    currentIndex = (index + total) % total;
    const card = certCards[currentIndex];
    const src = card.getAttribute('data-cert-src') || '';
    const year = card.getAttribute('data-cert-year') || '';
    const issuer = card.getAttribute('data-cert-issuer') || '';
    const title = card.getAttribute('data-cert-title') || '';
    const thumbImg = card.querySelector('.cert-img');
    const thumbLoaded = Boolean(thumbImg && thumbImg.classList.contains('is-loaded'));

    if (lightboxYear) lightboxYear.textContent = year;
    if (lightboxIssuer) lightboxIssuer.textContent = issuer;
    if (lightboxTitle) lightboxTitle.textContent = title;
    if (lightboxCounter) lightboxCounter.textContent = `${currentIndex + 1} / ${total}`;

    if (src && lightboxImg && lightboxFallback && (thumbLoaded || !(thumbImg && thumbImg.complete && thumbImg.naturalWidth === 0))) {
      lightboxImg.onerror = () => showFallback(year, issuer, title);
      lightboxImg.src = src;
      lightboxImg.alt = `${title} — ${issuer} (${year})`;
      lightboxImg.hidden = false;
      lightboxFallback.hidden = true;
    } else {
      showFallback(year, issuer, title);
    }
  };

  const closeLightbox = () => {
    if (lightbox.hidden) return;
    const triggerCard = currentIndex >= 0 ? certCards[currentIndex] : null;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lightboxImg) {
      lightboxImg.onerror = null;
      lightboxImg.hidden = true;
      lightboxImg.removeAttribute('src');
      lightboxImg.alt = '';
    }
    if (lightboxFallback) {
      lightboxFallback.hidden = true;
    }
    if (triggerCard) {
      triggerCard.focus();
    }
  };

  const openLightbox = (index) => {
    renderCertificate(index);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  };

  const stepLightbox = (delta) => {
    if (lightbox.hidden || currentIndex < 0) return;
    renderCertificate(currentIndex + delta);
  };

  certCards.forEach((card, index) => {
    card.addEventListener('click', () => openLightbox(index));
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => stepLightbox(-1));
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => stepLightbox(1));
  }

  closeBtn.addEventListener('click', closeLightbox);

  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (lightbox.hidden) return;
    if (event.key === 'Escape') {
      closeLightbox();
    } else if (event.key === 'ArrowLeft') {
      stepLightbox(-1);
    } else if (event.key === 'ArrowRight') {
      stepLightbox(1);
    }
  });
}

function initGalleryLightbox() {
  const lightbox = document.getElementById('gallery-lightbox');
  const closeBtn = document.getElementById('gallery-lightbox-close');
  const prevBtn = document.getElementById('gallery-lightbox-prev');
  const nextBtn = document.getElementById('gallery-lightbox-next');
  const lightboxImg = document.getElementById('gallery-lightbox-img');
  const lightboxTag = document.getElementById('gallery-lightbox-tag');
  const lightboxCounter = document.getElementById('gallery-lightbox-counter');
  const lightboxTitle = document.getElementById('gallery-lightbox-title');
  const galleryItems = Array.from(document.querySelectorAll('#gallery-grid .gallery-item'));

  if (!lightbox || !closeBtn || !lightboxImg || !galleryItems.length) return;

  let visibleItems = [];
  let currentIndex = -1;

  const renderPhoto = (index) => {
    const total = visibleItems.length;
    if (!total) return;
    currentIndex = (index + total) % total;

    const item = visibleItems[currentIndex];
    const img = item.querySelector('.gallery-img');
    const tagEl = item.querySelector('.gallery-caption-tag');
    const titleEl = item.querySelector('.gallery-caption-title');

    const src = img ? img.getAttribute('src') || '' : '';
    const tag = tagEl ? tagEl.textContent.trim() : '';
    const title = titleEl ? titleEl.textContent.trim() : (img ? img.alt : '');

    lightboxImg.src = src;
    lightboxImg.alt = title;
    if (lightboxTag) lightboxTag.textContent = tag;
    if (lightboxTitle) lightboxTitle.textContent = title;
    if (lightboxCounter) lightboxCounter.textContent = `${currentIndex + 1} / ${total}`;
  };

  const closeLightbox = () => {
    if (lightbox.hidden) return;
    const triggerItem = currentIndex >= 0 && visibleItems[currentIndex] ? visibleItems[currentIndex] : null;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    lightboxImg.removeAttribute('src');
    lightboxImg.alt = '';
    if (triggerItem) triggerItem.focus();
  };

  const openLightbox = (clickedItem) => {
    visibleItems = galleryItems.filter((item) => !item.classList.contains('is-hidden'));
    const startIdx = visibleItems.indexOf(clickedItem);
    if (startIdx === -1) return;

    renderPhoto(startIdx);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  };

  const stepLightbox = (delta) => {
    if (lightbox.hidden || currentIndex < 0) return;
    renderPhoto(currentIndex + delta);
  };

  galleryItems.forEach((item) => {
    item.addEventListener('click', () => openLightbox(item));
    item.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openLightbox(item);
      }
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => stepLightbox(-1));
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => stepLightbox(1));
  }

  closeBtn.addEventListener('click', closeLightbox);

  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (lightbox.hidden) return;
    if (event.key === 'Escape') {
      closeLightbox();
    } else if (event.key === 'ArrowLeft') {
      stepLightbox(-1);
    } else if (event.key === 'ArrowRight') {
      stepLightbox(1);
    }
  });
}

function showToast(title, message) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');

  const iconWrap = document.createElement('span');
  iconWrap.className = 'toast-icon';
  iconWrap.setAttribute('aria-hidden', 'true');
  iconWrap.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';

  const body = document.createElement('div');
  body.className = 'toast-body';
  const titleEl = document.createElement('p');
  titleEl.className = 'toast-title';
  titleEl.textContent = title;
  const msgEl = document.createElement('p');
  msgEl.className = 'toast-message';
  msgEl.textContent = message;
  body.appendChild(titleEl);
  body.appendChild(msgEl);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'toast-close';
  closeBtn.setAttribute('aria-label', 'Dismiss notification');
  closeBtn.innerHTML = '&times;';

  toast.appendChild(iconWrap);
  toast.appendChild(body);
  toast.appendChild(closeBtn);
  container.appendChild(toast);

  let dismissed = false;
  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    toast.classList.add('is-leaving');
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 280);
  };

  closeBtn.addEventListener('click', dismiss);
  setTimeout(dismiss, 5000);
}

function initRegistrationForm() {
  const form = document.getElementById('registration-form');
  const regTypeInput = document.getElementById('reg-type');
  const tabBtns = document.querySelectorAll('.reg-tab-btn');
  const tabPanels = document.querySelectorAll('[data-tab-fields]');
  const submitBtn = document.getElementById('reg-submit-btn');

  const nameInput = document.getElementById('reg-name');
  const emailInput = document.getElementById('reg-email');
  const phoneInput = document.getElementById('reg-phone');
  const errName = document.getElementById('err-name');
  const errEmail = document.getElementById('err-email');
  const errPhone = document.getElementById('err-phone');

  if (!form || !regTypeInput || !tabBtns.length || !submitBtn) return;

  const submitLabels = {
    visitor: 'Register Free as Visitor',
    exhibitor: 'Request Exhibitor Stall',
    sponsor: 'Submit Partnership Inquiry',
  };

  const successMessages = {
    visitor: {
      title: 'Visitor Pass Registered',
      message: 'Thank you for registering! We look forward to welcoming you in Brampton.',
    },
    exhibitor: {
      title: 'Exhibitor Stall Request Received',
      message: 'Thank you! Our team will follow up regarding booth availability and details.',
    },
    sponsor: {
      title: 'Partnership Inquiry Submitted',
      message: 'Thank you for partnering with INDOCAN Heritage & Trade Foundation.',
    },
  };

  let activeTab = 'visitor';

  const setFieldError = (input, errorEl, msg) => {
    if (input) input.classList.toggle('is-invalid', Boolean(msg));
    if (errorEl) errorEl.textContent = msg;
  };

  const clearErrors = () => {
    setFieldError(nameInput, errName, '');
    setFieldError(emailInput, errEmail, '');
    setFieldError(phoneInput, errPhone, '');
  };

  const switchTab = (tabName) => {
    activeTab = submitLabels[tabName] ? tabName : 'visitor';
    regTypeInput.value = activeTab;

    tabBtns.forEach((btn) => {
      const isSelected = btn.getAttribute('data-tab') === activeTab;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-selected', String(isSelected));
    });

    tabPanels.forEach((panel) => {
      const isVisible = panel.getAttribute('data-tab-fields') === activeTab;
      panel.hidden = !isVisible;
    });

    submitBtn.textContent = submitLabels[activeTab];
  };

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextTab = btn.getAttribute('data-tab') || 'visitor';
      switchTab(nextTab);
    });
  });

  if (nameInput) nameInput.addEventListener('input', () => setFieldError(nameInput, errName, ''));
  if (emailInput) emailInput.addEventListener('input', () => setFieldError(emailInput, errEmail, ''));
  if (phoneInput) phoneInput.addEventListener('input', () => setFieldError(phoneInput, errPhone, ''));

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearErrors();

    let isValid = true;
    const nameVal = nameInput ? nameInput.value.trim() : '';
    const emailVal = emailInput ? emailInput.value.trim() : '';
    const phoneVal = phoneInput ? phoneInput.value.trim() : '';
    const digitCount = phoneVal.replace(/\D/g, '').length;

    if (!nameVal) {
      setFieldError(nameInput, errName, 'Please enter your full name.');
      isValid = false;
    }

    if (!emailVal || !emailPattern.test(emailVal)) {
      setFieldError(emailInput, errEmail, 'Please enter a valid email address.');
      isValid = false;
    }

    if (!phoneVal || digitCount < 7) {
      setFieldError(phoneInput, errPhone, 'Please enter a valid phone number.');
      isValid = false;
    }

    if (!isValid) {
      const firstInvalid = form.querySelector('.is-invalid');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const currentTab = activeTab;
    form.reset();
    clearErrors();
    switchTab(currentTab);

    const feedback = successMessages[currentTab] || successMessages.visitor;
    showToast(feedback.title, feedback.message);
  });

  switchTab('visitor');
}

function initScrollReveal() {
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (!revealEls.length) return;

  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-revealed'));
    return;
  }

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  revealEls.forEach((el) => revealObserver.observe(el));
}

function initStatsCounter() {
  const strip = document.querySelector('.highlights-strip');
  if (!strip) return;

  const counters = Array.from(strip.querySelectorAll('[data-count-target]'));
  const setFinalValues = () => {
    strip.classList.add('in-view');
    counters.forEach((el) => {
      const target = Number(el.getAttribute('data-count-target'));
      const suffix = el.getAttribute('data-count-suffix') || '';
      if (!Number.isNaN(target)) {
        el.textContent = `${target}${suffix}`;
      }
    });
  };

  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    setFinalValues();
    return;
  }

  let hasAnimated = false;
  const duration = 1200;

  const runCountUp = () => {
    if (hasAnimated) return;
    hasAnimated = true;
    strip.classList.add('in-view');

    if (!counters.length) return;

    const parsed = counters
      .map((el) => ({
        el,
        target: Number(el.getAttribute('data-count-target')),
        suffix: el.getAttribute('data-count-suffix') || '',
      }))
      .filter((item) => !Number.isNaN(item.target));

    parsed.forEach((item) => {
      item.el.textContent = `0${item.suffix}`;
    });

    const startTime = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();

    const step = (now) => {
      const elapsed = Math.max(0, now - startTime);
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      parsed.forEach((item) => {
        const value = progress >= 1 ? item.target : Math.round(item.target * eased);
        item.el.textContent = `${value}${item.suffix}`;
      });

      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };

    requestAnimationFrame(step);
  };

  const statsObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          runCountUp();
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.25 }
  );

  statsObserver.observe(strip);
}

function initBackToTop() {
  const backToTopBtn = document.getElementById('back-to-top');
  if (!backToTopBtn) return;

  const updateVisibility = () => {
    backToTopBtn.classList.toggle('is-visible', window.scrollY > 450);
  };

  updateVisibility();
  window.addEventListener('scroll', updateVisibility, { passive: true });

  backToTopBtn.addEventListener('click', () => {
    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  console.log('INDOCAN Expo JS Initialized');

  /* ---------- Live Expo Countdown Timer ---------- */
  initCountdown();

  /* ---------- 17 Expos Category Filter Tabs ---------- */
  initExpoFilters();

  /* ---------- Gallery Category Filter Tabs ---------- */
  initGalleryFilters();

  /* ---------- Brand Logo, Leader Photo, Certificate & Gallery Fallbacks ---------- */
  initImageFallbacks();

  /* ---------- Certificate Lightbox Modal ---------- */
  initCertLightbox();

  /* ---------- Gallery Photo Lightbox Modal ---------- */
  initGalleryLightbox();

  /* ---------- Registration Form Tabs, Validation & Toast ---------- */
  initRegistrationForm();

  /* ---------- Scroll-Reveal Animations ---------- */
  initScrollReveal();

  /* ---------- Stats Strip Count-Up Animation ---------- */
  initStatsCounter();

  /* ---------- Back-to-Top Floating Button ---------- */
  initBackToTop();

  /* ---------- Sticky Header Scroll Shadow ---------- */
  const siteHeader = document.getElementById('site-header');
  const updateHeaderScrollState = () => {
    if (!siteHeader) return;
    siteHeader.classList.toggle('scrolled', window.scrollY > 40);
  };

  updateHeaderScrollState();
  window.addEventListener('scroll', updateHeaderScrollState, { passive: true });

  /* ---------- Mobile Navigation Drawer ---------- */
  const menuToggle = document.querySelector('.mobile-menu-toggle');
  const drawer = document.getElementById('mobile-nav-drawer');
  const overlay = document.getElementById('nav-overlay');
  const drawerClose = document.querySelector('.drawer-close');
  const drawerLinks = drawer ? drawer.querySelectorAll('a[href]') : [];

  const isDrawerOpen = () => Boolean(drawer && drawer.classList.contains('is-open'));

  const setDrawerState = (open, restoreFocus = false) => {
    if (!drawer || !overlay || !menuToggle) return;

    drawer.classList.toggle('is-open', open);
    overlay.classList.toggle('is-open', open);
    menuToggle.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
    document.body.style.overflow = open ? 'hidden' : '';

    menuToggle.setAttribute('aria-expanded', String(open));
    drawer.setAttribute('aria-hidden', String(!open));
    overlay.setAttribute('aria-hidden', String(!open));

    if (open && drawerClose) {
      drawerClose.focus();
    } else if (!open && restoreFocus) {
      menuToggle.focus();
    }
  };

  if (menuToggle && drawer && overlay) {
    menuToggle.addEventListener('click', () => {
      setDrawerState(!isDrawerOpen());
    });

    overlay.addEventListener('click', () => {
      setDrawerState(false, true);
    });

    if (drawerClose) {
      drawerClose.addEventListener('click', () => {
        setDrawerState(false, true);
      });
    }

    drawerLinks.forEach((link) => {
      link.addEventListener('click', () => {
        setDrawerState(false);
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isDrawerOpen()) {
        setDrawerState(false, true);
      }
    });

    const desktopMedia = window.matchMedia('(min-width: 769px)');
    const handleViewportChange = (event) => {
      if (event.matches && isDrawerOpen()) {
        setDrawerState(false);
      }
    };

    if (typeof desktopMedia.addEventListener === 'function') {
      desktopMedia.addEventListener('change', handleViewportChange);
    } else if (typeof desktopMedia.addListener === 'function') {
      desktopMedia.addListener(handleViewportChange);
    }
  }

  /* ---------- Desktop Dropdown Menus (Click / Touch / Keyboard) ---------- */
  const desktopDropdowns = document.querySelectorAll('.has-dropdown');
  const closeAllDesktopDropdowns = () => {
    desktopDropdowns.forEach((item) => {
      item.classList.remove('is-open');
      const toggle = item.querySelector('.nav-dropdown-toggle');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
    });
  };

  desktopDropdowns.forEach((item) => {
    const toggle = item.querySelector('.nav-dropdown-toggle');
    if (!toggle) return;

    toggle.addEventListener('click', (event) => {
      event.stopPropagation();
      const willOpen = !item.classList.contains('is-open');
      closeAllDesktopDropdowns();
      if (willOpen) {
        item.classList.add('is-open');
        toggle.setAttribute('aria-expanded', 'true');
      }
    });
  });

  if (desktopDropdowns.length > 0) {
    document.addEventListener('click', (event) => {
      if (!event.target || typeof event.target.closest !== 'function' || !event.target.closest('.has-dropdown')) {
        closeAllDesktopDropdowns();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeAllDesktopDropdowns();
      }
    });
  }

  /* ---------- Mobile Drawer Expandable Accordions ---------- */
  const mobileDropdownToggles = document.querySelectorAll('.mobile-dropdown-toggle');
  mobileDropdownToggles.forEach((toggle) => {
    const submenuId = toggle.getAttribute('aria-controls');
    const submenu = submenuId ? document.getElementById(submenuId) : null;
    if (!submenu) return;

    toggle.addEventListener('click', () => {
      const willOpen = !toggle.classList.contains('is-open');
      toggle.classList.toggle('is-open', willOpen);
      toggle.setAttribute('aria-expanded', String(willOpen));
      submenu.hidden = !willOpen;
    });
  });

  /* ---------- Active Navigation Link Highlighting (Multi-Page + Submenus) ---------- */
  const updateActiveNav = () => {
    const rawPath = (window.location.pathname || '').split('/').pop() || '';
    const currentPage = (rawPath.split('?')[0].split('#')[0] || 'index.html').toLowerCase();
    const currentHash = (window.location.hash || '').toLowerCase();
    const currentFull = currentHash ? `${currentPage}${currentHash}` : currentPage;

    const topNavLinks = document.querySelectorAll('a.nav-link, a.mobile-nav-link');
    topNavLinks.forEach((link) => {
      const href = (link.getAttribute('href') || '').toLowerCase();
      if (href.startsWith('#')) {
        link.classList.remove('active');
        link.removeAttribute('aria-current');
        return;
      }
      const isMatch = href === currentPage;
      link.classList.toggle('active', isMatch);
      if (isMatch) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    const subLinks = document.querySelectorAll('.dropdown-link, .mobile-submenu-link');
    subLinks.forEach((link) => {
      const href = (link.getAttribute('href') || '').toLowerCase();
      const isExactHashMatch = href.includes('#') && href === currentFull;
      const isExactPageMatch = !href.includes('#') && href === currentPage && !currentHash;
      const isRegisterTopActive = currentPage === 'register.html' && href === 'register.html';
      const isMatch = (isExactHashMatch || isExactPageMatch) && !isRegisterTopActive;

      link.classList.toggle('active', isMatch);
      if (isMatch) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    desktopDropdowns.forEach((item) => {
      const toggle = item.querySelector('.nav-dropdown-toggle');
      const hasActiveChild = Boolean(item.querySelector('.dropdown-link.active'));
      if (toggle) toggle.classList.toggle('active', hasActiveChild);
    });

    mobileDropdownToggles.forEach((toggle) => {
      const submenuId = toggle.getAttribute('aria-controls');
      const submenu = submenuId ? document.getElementById(submenuId) : null;
      const hasActiveChild = Boolean(submenu && submenu.querySelector('.mobile-submenu-link.active'));
      toggle.classList.toggle('active', hasActiveChild);
      if (hasActiveChild && submenu) {
        toggle.classList.add('is-open');
        toggle.setAttribute('aria-expanded', 'true');
        submenu.hidden = false;
      }
    });
  };

  updateActiveNav();
  window.addEventListener('hashchange', updateActiveNav);
});
