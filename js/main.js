/**
 * VUE (Voyage, Unite & Explore) — Landing Page Interactions
 * Replace GOOGLE_PLAY_LINK and APP_STORE_LINK below (or in index.html)
 * when the mobile apps are published to the stores.
 */
(() => {
  'use strict';

  const STORE_LINKS = {
    googlePlay: 'GOOGLE_PLAY_LINK',
    appStore: 'APP_STORE_LINK',
  };

  const PLACEHOLDERS = new Set(['GOOGLE_PLAY_LINK', 'APP_STORE_LINK', '#']);

  /* ------------------------------------------------------------------------
     1. Sticky Header State
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  if (header) {
    const updateHeader = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
    };
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
  }

  /* ------------------------------------------------------------------------
     2. Interactive Smartphone Mockup Tabs (with Arrow-Key Support)
     ------------------------------------------------------------------------ */
  const phoneTabs = Array.from(document.querySelectorAll('[data-phone-tab]'));
  const phonePanels = Array.from(document.querySelectorAll('.app-panel'));

  function activatePhoneTab(targetTab) {
    const targetKey = targetTab.dataset.phoneTab;

    phoneTabs.forEach((tab) => {
      const isSelected = tab === targetTab;
      tab.classList.toggle('is-active', isSelected);
      tab.setAttribute('aria-selected', String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;
    });

    phonePanels.forEach((panel) => {
      const matches = panel.id === `panel-${targetKey}`;
      panel.classList.toggle('is-active', matches);
      panel.hidden = !matches;
    });
  }

  phoneTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activatePhoneTab(tab));

    tab.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      const offset = event.key === 'ArrowRight' ? 1 : -1;
      const nextIndex = (index + offset + phoneTabs.length) % phoneTabs.length;
      const nextTab = phoneTabs[nextIndex];
      activatePhoneTab(nextTab);
      nextTab.focus();
    });
  });

  /* ------------------------------------------------------------------------
     3. Light-Dismiss Fallback for Native <dialog closedby="any">
     ------------------------------------------------------------------------ */
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutsideDialog = (event, dialog) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (event) => {
        pressedOutside = isOutsideDialog(event, dialog);
      });
      dialog.addEventListener('pointerup', (event) => {
        if (pressedOutside && isOutsideDialog(event, dialog)) {
          dialog.close();
        }
      });
    });
  }

  document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.closest('dialog')?.close();
    });
  });

  /* ------------------------------------------------------------------------
     4. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const mobileDialog = document.getElementById('mobile-nav-dialog');
  const mobileOpenBtn = document.getElementById('mobile-menu-open');
  const mobileCloseBtn = document.getElementById('mobile-menu-close');

  if (mobileDialog && mobileOpenBtn && mobileCloseBtn) {
    mobileOpenBtn.addEventListener('click', () => mobileDialog.showModal());
    mobileCloseBtn.addEventListener('click', () => mobileDialog.close());

    mobileDialog.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', () => {
        mobileDialog.close();
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Store Links & Pre-Release Early Access Modal
     ------------------------------------------------------------------------ */
  const storeModal = document.getElementById('store-modal');
  const storeBadge = document.getElementById('store-modal-badge');
  const storeTitle = document.getElementById('store-modal-title');
  const storeDesc = document.getElementById('store-modal-desc');
  const waitlistForm = document.getElementById('waitlist-form');
  const waitlistFeedback = document.getElementById('waitlist-feedback');

  function openStoreModal(platform) {
    if (!storeModal) return;
    if (waitlistFeedback) waitlistFeedback.textContent = '';

    if (platform === 'google-play') {
      storeBadge.textContent = 'Google Play · Pre-Release';
      storeTitle.textContent = 'VUE for Android is launching soon.';
      storeDesc.textContent =
        'Our Google Play release is currently in pre-launch testing. Enter your email to receive the Play Store link the moment we go live.';
    } else if (platform === 'app-store') {
      storeBadge.textContent = 'App Store · Pre-Release';
      storeTitle.textContent = 'VUE for iOS is launching soon.';
      storeDesc.textContent =
        'Our Apple App Store release is currently in final review prep. Enter your email to get notified as soon as downloads open.';
    } else {
      storeBadge.textContent = 'Early Access';
      storeTitle.textContent = 'VUE is launching soon.';
      storeDesc.textContent =
        'We are finalizing our beta release for iOS and Android. Leave your email below and we will send you a direct invite as soon as store downloads go live.';
    }

    storeModal.showModal();
  }

  // Sync JS STORE_LINKS overrides if updated in JS instead of HTML
  document.querySelectorAll('[data-store]').forEach((anchor) => {
    const storeKey = anchor.dataset.store;
    if (storeKey === 'google-play' && !PLACEHOLDERS.has(STORE_LINKS.googlePlay)) {
      anchor.setAttribute('href', STORE_LINKS.googlePlay);
    }
    if (storeKey === 'app-store' && !PLACEHOLDERS.has(STORE_LINKS.appStore)) {
      anchor.setAttribute('href', STORE_LINKS.appStore);
    }

    anchor.addEventListener('click', (event) => {
      const currentHref = anchor.getAttribute('href') || '';
      if (PLACEHOLDERS.has(currentHref)) {
        event.preventDefault();
        openStoreModal(storeKey);
      }
    });
  });

  document.querySelectorAll('[data-open-waitlist]').forEach((btn) => {
    btn.addEventListener('click', () => openStoreModal('general'));
  });

  if (waitlistForm && waitlistFeedback) {
    waitlistForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const emailInput = waitlistForm.querySelector('input[type="email"]');
      const email = emailInput ? emailInput.value.trim() : '';
      if (!email) return;

      waitlistFeedback.textContent = `Thanks! ${email} has been noted for our 2026 launch wave.`;
      waitlistForm.reset();
    });
  }

  /* ------------------------------------------------------------------------
     6. Footer Information Dialogs (About, Contact, Privacy, Terms)
     ------------------------------------------------------------------------ */
  const INFO_CONTENT = {
    about: {
      badge: 'Company',
      title: 'About VUE',
      paragraphs: [
        'VUE (Voyage, Unite & Explore) is a TravelTech startup building one calm, connected platform for modern travelers.',
        'Our mission — Your World. One Journey. — brings transparent accommodation pricing, local discovery, AI itinerary planning, group coordination, and expense splitting together without dark patterns or hidden fees.',
      ],
    },
    contact: {
      badge: 'Contact',
      title: 'Get in touch with VUE',
      paragraphs: [
        'Have partnership inquiries, press questions, or early-access feedback? Reach our team at hello@vuetravel.app.',
        'Hospitality & local experience partners interested in transparent-pricing listings can write to partners@vuetravel.app.',
      ],
    },
    privacy: {
      badge: 'VUE Shield',
      title: 'Privacy Policy Summary',
      paragraphs: [
        'Privacy is foundational to VUE. Live location sharing inside VUE Together is strictly opt-in, scoped to active trips you approve, and can be paused with a single tap at any moment.',
        'We do not sell traveler itineraries, location histories, or group expense data to third-party ad brokers.',
      ],
    },
    terms: {
      badge: 'Legal',
      title: 'Terms & Conditions Summary',
      paragraphs: [
        'VUE is currently in pre-release ahead of our 2026 mobile launch. Feature previews and sample itineraries shown on this landing page represent our upcoming iOS and Android releases.',
        'Full service terms covering transparent stay bookings, group expense records, and user accounts will be published alongside our public store launch.',
      ],
    },
  };

  const infoModal = document.getElementById('info-modal');
  const infoBadge = document.getElementById('info-modal-badge');
  const infoTitle = document.getElementById('info-modal-title');
  const infoBody = document.getElementById('info-modal-body');

  document.querySelectorAll('[data-info-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.infoModal;
      const entry = INFO_CONTENT[key];
      if (!entry || !infoModal || !infoBody) return;

      infoBadge.textContent = entry.badge;
      infoTitle.textContent = entry.title;
      infoBody.replaceChildren(
        ...entry.paragraphs.map((text) => {
          const p = document.createElement('p');
          p.textContent = text;
          return p;
        })
      );

      infoModal.showModal();
    });
  });

  /* ------------------------------------------------------------------------
     7. Entrance Scroll Animations (Respecting prefers-reduced-motion)
     ------------------------------------------------------------------------ */
  const revealNodes = document.querySelectorAll('.reveal');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealNodes.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealNodes.forEach((el) => revealObserver.observe(el));
  }
})();
