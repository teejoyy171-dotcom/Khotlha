(() => {
  const config = window.KHOTLHA_CONFIG || {};
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav-links');

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!expanded));
      toggle.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
      nav.classList.toggle('is-open', !expanded);
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation');
      nav.classList.remove('is-open');
    }));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open navigation');
        nav.classList.remove('is-open');
        toggle.focus();
      }
    });
  }

  document.querySelectorAll('[data-year]').forEach(node => { node.textContent = String(new Date().getFullYear()); });

  const phone = String(config.phone || '').trim();
  const secondaryPhones = Array.isArray(config.secondaryPhones)
    ? config.secondaryPhones.map(number => String(number).trim()).filter(Boolean)
    : [];
  const email = String(config.email || '').trim();
  const whatsapp = String(config.whatsappNumber || '').replace(/\D/g, '');
  const whatsappDisplay = String(config.whatsappDisplayNumber || '').trim();

  document.querySelectorAll('[data-contact="phone"]').forEach(node => {
    if (!phone) return;
    node.textContent = phone;
    node.href = `tel:${phone.replace(/[^+\d]/g, '')}`;
    node.classList.add('is-visible');
  });
  document.querySelectorAll('[data-additional-phones]').forEach(container => {
    container.replaceChildren();
    secondaryPhones.forEach(number => {
      const link = document.createElement('a');
      link.href = `tel:${number.replace(/[^+\d]/g, '')}`;
      link.textContent = number;
      link.className = 'is-visible';
      container.append(link);
    });
    if (secondaryPhones.length) container.classList.add('is-visible');
  });
  document.querySelectorAll('[data-contact="email"]').forEach(node => {
    if (!email) return;
    node.textContent = email;
    node.href = `mailto:${email}`;
    node.classList.add('is-visible');
  });
  document.querySelectorAll('[data-contact-value="phone"]').forEach(node => { if (phone) node.textContent = phone; });
  document.querySelectorAll('[data-contact-value="email"]').forEach(node => { if (email) node.textContent = email; });
  document.querySelectorAll('[data-whatsapp-number]').forEach(node => {
    if (whatsappDisplay) node.textContent = `WhatsApp: ${whatsappDisplay}`;
  });

  const generalMessage = encodeURIComponent('Hello Khotlha Trading & Projects. I am interested in your woodwork services and would like to request a quotation.');
  document.querySelectorAll('[data-whatsapp]').forEach(node => {
    if (!whatsapp) return;
    node.href = `https://wa.me/${whatsapp}?text=${generalMessage}`;
    node.classList.add('is-visible');
  });
  document.querySelectorAll('[data-whatsapp-quote]').forEach(node => {
    if (!whatsapp) return;
    const service = String(node.dataset.service || '').trim();
    const enquiry = service
      ? `Hello Khotlha Trading & Projects. I would like to request a quotation for ${service}.`
      : 'Hello Khotlha Trading & Projects. I would like to request a quotation for my woodwork project.';
    node.href = `https://wa.me/${whatsapp}?text=${encodeURIComponent(enquiry)}`;
    node.target = '_blank';
    node.rel = 'noopener noreferrer';
  });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const compactLayout = window.matchMedia('(max-width: 760px)');

  if (!reducedMotion.matches && 'IntersectionObserver' in window) {
    const revealSelector = [
      '.section-heading', '.section-intro', '.intro-image', '.intro-copy',
      '.service-card', '.feature-image', '.feature-copy', '.preview-image',
      '.about-intro-grid > *', '.about-visual-photo', '.about-visual-copy',
      '.value-card', '.service-feature-image', '.service-feature-copy',
      '.featured-project-heading', '.gallery-item', '.contact-sidebar',
      '.contact-bottom-inner > *'
    ].join(',');
    const revealItems = [...document.querySelectorAll(revealSelector)];
    ['.home-service-grid .service-card', '.preview-gallery .preview-image', '.values-grid .value-card', '.project-photo-grid .gallery-item']
      .forEach(selector => document.querySelectorAll(selector).forEach((item, index) => {
        item.style.setProperty('--reveal-delay', `${Math.min(index, 4) * 65}ms`);
      }));
    revealItems.forEach(item => item.classList.add('motion-reveal'));
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    revealItems.forEach(item => revealObserver.observe(item));
  }

  const parallaxItems = [...document.querySelectorAll('.hero-photo, .page-hero-image')];
  if (parallaxItems.length) {
    let parallaxFrame = 0;
    const updateParallax = () => {
      parallaxFrame = 0;
      parallaxItems.forEach(item => {
        if (reducedMotion.matches || compactLayout.matches) {
          item.style.removeProperty('--parallax-y');
          return;
        }
        const rect = item.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) {
          item.style.setProperty('--parallax-y', '0px');
          return;
        }
        const progress = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
        const offset = Math.max(-16, Math.min(16, -progress * 24));
        item.style.setProperty('--parallax-y', `${offset.toFixed(1)}px`);
      });
    };
    const scheduleParallax = () => {
      if (!parallaxFrame) parallaxFrame = window.requestAnimationFrame(updateParallax);
    };
    window.addEventListener('scroll', scheduleParallax, { passive: true });
    window.addEventListener('resize', scheduleParallax, { passive: true });
    reducedMotion.addEventListener('change', scheduleParallax);
    compactLayout.addEventListener('change', scheduleParallax);
    scheduleParallax();
  }

  })();
