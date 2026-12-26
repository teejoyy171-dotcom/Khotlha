(() => {
  const items = [...document.querySelectorAll('.gallery-item')];
  if (!items.length) return;

  const filterButtons = [...document.querySelectorAll('[data-gallery-filter]')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const transitionTimers = new WeakMap();

  const applyFilter = selectedButton => {
    const filter = selectedButton.dataset.galleryFilter || 'all';
    filterButtons.forEach(button => {
      const active = button === selectedButton;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });

    items.forEach(item => {
      const matches = filter === 'all' || item.dataset.category === filter;
      const timer = transitionTimers.get(item);
      if (timer) window.clearTimeout(timer);

      if (matches) {
        if (item.hidden) {
          item.hidden = false;
          item.classList.add('is-entering');
          requestAnimationFrame(() => requestAnimationFrame(() => item.classList.remove('is-entering')));
        } else {
          item.classList.remove('is-filtering-out');
        }
        return;
      }

      if (item.hidden) return;
      item.classList.remove('is-entering');
      item.classList.add('is-filtering-out');
      const duration = reducedMotion.matches ? 0 : 280;
      if (duration === 0) {
        item.hidden = true;
        item.classList.remove('is-filtering-out');
        return;
      }
      const nextTimer = window.setTimeout(() => {
        item.hidden = true;
        item.classList.remove('is-filtering-out');
        transitionTimers.delete(item);
      }, duration);
      transitionTimers.set(item, nextTimer);
    });
  };

  filterButtons.forEach(button => button.addEventListener('click', () => applyFilter(button)));

  const lightbox = document.querySelector('.lightbox');
  const image = lightbox?.querySelector('img');
  const caption = lightbox?.querySelector('figcaption');
  if (!lightbox || !image || !caption) return;

  let currentIndex = 0;
  const open = index => {
    const visibleItems = items.filter(item => !item.hidden);
    if (!visibleItems.length) return;
    const currentItem = items[currentIndex];
    const visibleIndex = Math.max(0, visibleItems.indexOf(currentItem));
    const nextIndex = (visibleIndex + index + visibleItems.length) % visibleItems.length;
    const item = visibleItems[nextIndex];
    currentIndex = items.indexOf(item);
    image.src = item.dataset.full;
    image.alt = item.querySelector('img').alt;
    caption.textContent = `${item.dataset.title} — Khotlha project.`;
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lightbox.querySelector('.lightbox-close')?.focus();
  };
  const close = () => {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    image.src = '';
  };

  items.forEach((item, index) => item.addEventListener('click', () => {
    if (!item.hidden) {
      currentIndex = index;
      open(0);
    }
  }));
  lightbox.querySelector('.lightbox-close')?.addEventListener('click', close);
  lightbox.querySelector('.lightbox-prev')?.addEventListener('click', () => open(-1));
  lightbox.querySelector('.lightbox-next')?.addEventListener('click', () => open(1));
  lightbox.addEventListener('click', event => { if (event.target === lightbox) close(); });
  document.addEventListener('keydown', event => {
    if (!lightbox.classList.contains('open')) return;
    if (event.key === 'Escape') close();
    if (event.key === 'ArrowLeft') open(-1);
    if (event.key === 'ArrowRight') open(1);
  });
})();
