/* Premium JS for She Can Foundation */

(function () {
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Loader
  window.addEventListener('load', () => {
    const loader = document.getElementById('loader');
    if (!loader) return;
    loader.style.opacity = '0';
    setTimeout(() => (loader.style.display = 'none'), 250);
  });

  setTimeout(() => {
    const loader = document.getElementById('loader');
    if (loader) loader.style.display = 'none';
  }, 2000);

  // Mobile nav toggle
  const navToggle = document.querySelector('.nav-toggle');
  const navMenu = document.getElementById('navMenu');
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      navMenu.classList.toggle('nav-open', !expanded);
    });

    navMenu.addEventListener('click', (e) => {
      const a = e.target && e.target.closest && e.target.closest('a');
      if (!a) return;
      if (window.innerWidth < 760) {
        navToggle.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('nav-open');
      }
    });
  }

  // FAQ Accordion (smooth height + ARIA)
  const faqRoot = document.querySelector('#faq .accordion');
  if (faqRoot) {
    const items = Array.from(faqRoot.querySelectorAll('.accordion-item'));

    const setOpen = (item, open) => {
      const header = item.querySelector('.accordion-header');
      const body = item.querySelector('.accordion-body');
      if (!header || !body) return;

      header.setAttribute('aria-expanded', String(open));
      item.dataset.open = open ? 'true' : 'false';
      body.setAttribute('aria-hidden', String(!open));

      if (prefersReduced) {
        body.style.display = open ? 'block' : 'none';
        body.style.maxHeight = open ? body.scrollHeight + 'px' : '0px';
        return;
      }

      if (open) {
        body.style.display = 'block';
        body.style.maxHeight = '0px';
        body.getBoundingClientRect(); // force reflow
        body.style.maxHeight = body.scrollHeight + 'px';
      } else {
        body.style.maxHeight = body.scrollHeight + 'px';
        body.getBoundingClientRect();
        body.style.maxHeight = '0px';
        const onEnd = () => {
          body.style.display = 'none';
          body.removeEventListener('transitionend', onEnd);
        };
        body.addEventListener('transitionend', onEnd);
      }
    };

    items.forEach((item) => {
      const header = item.querySelector('.accordion-header');
      const body = item.querySelector('.accordion-body');
      if (!header) return;

      item.dataset.open = 'false';
      header.setAttribute('aria-expanded', 'false');
      if (body) {
        body.style.display = 'none';
        body.style.maxHeight = '0px';
      }

      header.addEventListener('click', () => {
        const willOpen = header.getAttribute('aria-expanded') !== 'true';

        // Single-open behavior
        items.forEach((other) => {
          if (other === item) return;
          setOpen(other, false);
        });

        setOpen(item, willOpen);
      });

      header.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          header.click();
        }
      });
    });
  }

  // Statistics counter (IntersectionObserver, runs once)
  const statsSection = document.getElementById('impact');
  const counters = Array.from(document.querySelectorAll('.counter[data-target]'));

  const formatNumber = (n) => n.toLocaleString('en-IN');

  if (statsSection && counters.length) {
    let hasRun = false;

    const runCounter = () => {
      if (hasRun) return;
      hasRun = true;

      counters.forEach((counter) => {
        const target = Number(counter.getAttribute('data-target') || '0');
        counter.textContent = '0';
        if (!target) return;

        const duration = prefersReduced ? 1 : 1100;
        const start = performance.now();

        const tick = (now) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          const current = Math.round(target * eased);
          counter.textContent = formatNumber(current);
          if (t < 1) requestAnimationFrame(tick);
        };

        requestAnimationFrame(tick);
      });
    };

    if (typeof IntersectionObserver !== 'undefined') {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              runCounter();
              obs.disconnect();
            }
          });
        },
        { threshold: 0.25 }
      );
      obs.observe(statsSection);
    } else {
      runCounter();
    }
  }

  // Gallery Lightbox (keyboard + Escape)
  const gallery = document.getElementById('gallery');
  const lightbox = document.getElementById('lightbox');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const closeBtn = lightbox ? lightbox.querySelector('.lightbox-close') : null;
  const prevBtn = document.getElementById('prevImage');
  const nextBtn = document.getElementById('nextImage');
  const backdrop = lightbox ? lightbox.querySelector('.lightbox-backdrop') : null;

  const galleryButtons = gallery ? Array.from(gallery.querySelectorAll('.gallery-item[data-full]')) : [];

  if (lightbox && lightboxImage && galleryButtons.length) {
    let currentIndex = 0;
    let lastActiveEl = null;

    const openLightbox = (index) => {
      currentIndex = (index + galleryButtons.length) % galleryButtons.length;
      const btn = galleryButtons[currentIndex];
      const src = btn.getAttribute('data-full') || btn.querySelector('img')?.src;
      const label = btn.getAttribute('aria-label') || '';

      lastActiveEl = document.activeElement;

      lightbox.hidden = false;
      lightbox.style.display = 'block';
      lightboxImage.src = src;
      lightboxImage.alt = label || 'Gallery image';
      if (lightboxTitle) lightboxTitle.textContent = label || '';

      document.body.style.overflow = 'hidden';
      closeBtn && closeBtn.focus();
    };

    const closeLightbox = () => {
      if (lightboxImage) lightboxImage.src = '';
      lightbox.hidden = true;
      lightbox.style.display = 'none';
      document.body.style.overflow = '';
      if (lastActiveEl && typeof lastActiveEl.focus === 'function') lastActiveEl.focus();
    };

    galleryButtons.forEach((btn, idx) => {
      btn.addEventListener('click', () => openLightbox(idx));
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(idx);
        }
      });
    });

    closeBtn && closeBtn.addEventListener('click', closeLightbox);
    backdrop && backdrop.addEventListener('click', closeLightbox);
    prevBtn && prevBtn.addEventListener('click', () => openLightbox(currentIndex - 1));
    nextBtn && nextBtn.addEventListener('click', () => openLightbox(currentIndex + 1));

    document.addEventListener('keydown', (e) => {
      if (!lightbox || lightbox.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') openLightbox(currentIndex - 1);
      if (e.key === 'ArrowRight') openLightbox(currentIndex + 1);
    });
  }

  // Footer newsletter validation
  const footerNewsletterForm = document.getElementById('footerNewsletterForm');
  if (footerNewsletterForm) {
    footerNewsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const emailEl = document.getElementById('footerNewsletterEmail');
      const responseEl = document.getElementById('footerNewsletterResponse');
      const email = emailEl?.value?.trim() || '';
      if (!emailEl || !responseEl) return;

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!email || !emailPattern.test(email)) {
        responseEl.textContent = 'Please enter a valid email address.';
        responseEl.style.color = '#F43F5E';
        return;
      }

      responseEl.textContent = 'Thank you for subscribing!';
      responseEl.style.color = '#22C55E';
      footerNewsletterForm.reset();
    });
  }

  // Contact form UX
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    const contactMsg = document.getElementById('contactMsg');

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('contactName')?.value?.trim() || '';
      const email = document.getElementById('contactEmail')?.value?.trim() || '';
      const subject = document.getElementById('contactSubject')?.value?.trim() || '';
      const message = document.getElementById('contactMessage')?.value?.trim() || '';

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!name || !emailPattern.test(email) || !subject || !message) {
        if (contactMsg) {
          contactMsg.textContent = 'Please complete all fields with a valid email.';
          contactMsg.style.color = '#F43F5E';
        }
        return;
      }

      if (contactMsg) {
        contactMsg.textContent = 'Message sent! We will get back to you shortly.';
        contactMsg.style.color = '#22C55E';
      }

      contactForm.reset();
    });
  }
})();

