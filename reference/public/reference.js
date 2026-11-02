(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const desktop = matchMedia('(min-width: 80em)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const toggle = $('.primary-nav__toggle');
  const nav = $('.primary-nav__inner');
  const backdrop = $('.primary-nav__backdrop');
  const menuItems = $$('.primary-nav__list-item--has-children');
  function setSubmenu(item, open) {
    $(':scope > .primary-nav__list-item-link', item)?.setAttribute('aria-expanded', String(open));
    $(':scope > .primary-nav__lvl-2-wrap', item)?.setAttribute('aria-hidden', String(!open));
  }
  function closeMenus() {
    menuItems.forEach(item => setSubmenu(item, false));
    toggle?.setAttribute('aria-expanded', 'false');
    nav?.setAttribute('aria-hidden', String(!desktop.matches));
    backdrop?.classList.add('primary-nav__backdrop--hidden');
    document.body.classList.remove('has-scroll-lock');
    document.documentElement.style.overflow = '';
  }
  function size() {
    document.documentElement.style.setProperty('--viewport-height', `${innerHeight}px`);
    document.documentElement.style.setProperty('--scrollbar-width', `${innerWidth - document.documentElement.clientWidth}px`);
    closeMenus();
  }
  size();
  desktop.addEventListener('change', size);
  window.addEventListener('resize', () => document.documentElement.style.setProperty('--viewport-height', `${innerHeight}px`));
  toggle?.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    nav.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('has-scroll-lock', open);
    document.documentElement.style.overflow = open ? 'hidden' : '';
    backdrop.classList.toggle('primary-nav__backdrop--hidden', !open);
  });
  menuItems.forEach(item => {
    const trigger = $(':scope > .primary-nav__list-item-link', item);
    trigger?.addEventListener('click', event => {
      event.preventDefault();
      const open = trigger.getAttribute('aria-expanded') !== 'true';
      menuItems.forEach(other => setSubmenu(other, other === item && open));
      backdrop.classList.toggle('primary-nav__backdrop--hidden', !open && desktop.matches);
    });
  });
  backdrop?.addEventListener('click', closeMenus);
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenus(); });
  document.addEventListener('click', event => { if (!event.target.closest('.primary-nav') && !event.target.closest('.primary-nav__toggle')) closeMenus(); });

  $$('.bx-promo-carousel').forEach(carousel => {
    const track = $('.bx-promo-carousel__items', carousel);
    const slides = $$('.bx-promo-carousel__item', track);
    const navigation = $('.bx-promo-carousel__nav', carousel);
    navigation?.classList.remove('bx-promo-carousel__nav--fake');
    $('.bx-dot-nav', carousel)?.classList.remove('bx-dot-nav--fake');
    const dots = $$('.bx-dot-nav__item-link', carousel);
    let current = 0;
    let timer;
    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        slide.hidden = i !== current;
        slide.inert = i !== current;
        slide.setAttribute('aria-hidden', String(i !== current));
        slide.classList.toggle('tns-slide-active', i === current);
      });
      dots.forEach((dot, i) => {
        dot.parentElement.classList.toggle('bx-dot-nav__item--active', i === current);
        dot.setAttribute('aria-current', i === current ? 'true' : 'false');
      });
    }
    dots.forEach((dot, i) => {
      dot.tabIndex = 0;
      dot.href = '#' + slides[i].id;
      dot.setAttribute('aria-label', `Go to slide ${$('.bx-promo-carousel-item__title', slides[i])?.textContent.trim() || i + 1}`);
      dot.addEventListener('click', e => { e.preventDefault(); stop(); show(i); });
    });
    const prev = $('.bx-promo-carousel__nav-button--prev', carousel);
    const next = $('.bx-promo-carousel__nav-button--next', carousel);
    for (const button of [prev, next]) if (button) button.disabled = false;
    prev?.addEventListener('click', () => { stop(); show(current - 1); });
    next?.addEventListener('click', () => { stop(); show(current + 1); });
    function stop() { clearInterval(timer); }
    function play() { stop(); if (!reducedMotion.matches) timer = setInterval(() => show(current + 1), 9000); }
    carousel.addEventListener('mouseenter', stop);
    carousel.addEventListener('mouseleave', play);
    carousel.addEventListener('focusin', stop);
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : play());
    let touchX;
    carousel.addEventListener('touchstart', e => { touchX = e.changedTouches[0].clientX; }, { passive: true });
    carousel.addEventListener('touchend', e => {
      const distance = e.changedTouches[0].clientX - touchX;
      if (Math.abs(distance) > 50) { stop(); show(current + (distance > 0 ? -1 : 1)); }
    }, { passive: true });
    show(0); play();
  });

  const ticker = $('.bx-tickertape__ticker');
  if (ticker) {
    const item = ticker.firstElementChild;
    for (let i = 0; i < 2; i++) { const copy = item.cloneNode(true); copy.setAttribute('aria-hidden', 'true'); ticker.append(copy); }
  }
  const info = $('#reference-info');
  function showInfo(title, copy) {
    closeMenus();
    $('#reference-info-title').textContent = title;
    $('#reference-info-copy').textContent = copy;
    info.showModal();
  }
  $$('a[href="#footnote1"]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    showInfo('Blackstone reference information', 'The alternative asset manager ranking and assets under management are Blackstone’s published company information. They are not NJYR’s assets, investments or track record.');
  }));
  $$('a[href="#contact-us"]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); location.href = '/preview/?page=Contact%20Us';
  }));
  $$('a').filter(a => /Manage Cookies/i.test(a.textContent)).forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); showInfo('Cookie preferences', 'This reference copy does not load Blackstone’s cookies, analytics or advertising. No optional tracking cookies are used.');
  }));
  $$('.reference-close').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
  $$('dialog').forEach(dialog => dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); }));
  const search = $('#reference-search');
  const searchInput = $('#reference-search-input');
  const directory = [...new Map($$('a[href^="/preview/"]').map(a => [a.href, { href: a.getAttribute('href'), title: new URL(a.href).searchParams.get('page') }])).values()];
  function searchResults() {
    const query = searchInput.value.toLowerCase().trim();
    const matches = directory.filter(item => item.title.toLowerCase().includes(query)).slice(0, 12);
    const container = $('#reference-search-results'); container.replaceChildren();
    for (const match of matches) { const a = document.createElement('a'); a.href = match.href; a.textContent = match.title; container.append(a); }
    if (!matches.length) container.textContent = 'No matching pages.';
  }
  $$('[data-local-search]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); closeMenus(); search.showModal(); searchResults(); searchInput.focus(); }));
  searchInput?.addEventListener('input', searchResults);
  $$('[data-reference-form]').forEach(form => form.addEventListener('submit', event => {
    event.preventDefault();
    $('.reference-form-status', form).textContent = 'Preview only — nothing was sent. Subscription delivery will be connected during customization.';
  }));
  const title = $('#placeholder-title');
  if (title) { title.textContent = new URLSearchParams(location.search).get('page') || 'Page preview'; document.title = `${title.textContent} | NJYR preview`; }
  if (!reducedMotion.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('reference-revealed'); observer.unobserve(entry.target); }
    }), { threshold: 0.05 });
    $$('.bx-offerings__inner, .bx-two-up-content__inner, .bx-announcement__inner, .bx-featured-news__inner').forEach(el => { el.classList.add('reference-reveal'); observer.observe(el); });
  }
})();
