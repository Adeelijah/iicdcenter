(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  const mobile = window.matchMedia('(max-width:780px)');
  function closeMenu() {
    if (!nav || !toggle) return;
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded','false');
    if (mobile.matches) nav.setAttribute('inert',''); else nav.removeAttribute('inert');
  }
  if (toggle && nav) {
    header?.classList.add('nav-enhanced');
    closeMenu();
    toggle.addEventListener('click', () => {
      const open = !nav.classList.contains('open');
      if (!open) { closeMenu(); return; }
      nav.removeAttribute('inert');
      nav.classList.add('open');
      toggle.setAttribute('aria-expanded','true');
    });
    nav.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); toggle.focus(); }
    });
    document.addEventListener('click', e => { if (!nav.contains(e.target) && !toggle.contains(e.target)) closeMenu(); });
    mobile.addEventListener('change', closeMenu);
  }
  if (header) {
    // A single intersection observer toggles the header border, without scroll event work.
    const marker = document.createElement('span');
    marker.setAttribute('aria-hidden','true');
    marker.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:1px;pointer-events:none';
    document.body.prepend(marker);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => header.classList.toggle('scrolled', !entry.isIntersecting)).observe(marker);
    }
  }

  // Visible content stays available with JavaScript disabled. Respect system reduced motion.
  let reveals;
  function startMotion() {
    if (reducedMotion.matches || !('IntersectionObserver' in window)) return;
    document.documentElement.classList.add('motion-ready');
    const initial = document.querySelector('.hero');
    if (initial) {
      initial.querySelectorAll('.ed-heading,.ed-photo,.ed-copy').forEach((el,i) => {
        el.style.setProperty('--delay', i*55+'ms');
        el.classList.add('enter-initial');
      });
    } else {
      document.querySelector('.page-intro')?.classList.add('enter-initial');
    }
    reveals = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) reveal(entry.target);
      }
    }, {rootMargin:'0px 0px 5% 0px', threshold:0.01});
    const targets = document.querySelectorAll('.editorial:not(.hero), .archive-feature, .home-visit, .section, .gallery-grid > figure, .site-footer');
    targets.forEach(el => {
      // Never hide material already on screen (including the restored scroll position).
      if (el.getBoundingClientRect().top > window.innerHeight + 20) {
        el.classList.add('motion-pending');
        reveals.observe(el);
      }
    });
  }
  function reveal(el) {
    el.classList.remove('motion-pending');
    el.classList.add('motion-visible');
    reveals?.unobserve(el);
  }
  function stopMotion() {
    reveals?.disconnect();
    document.documentElement.classList.remove('motion-ready');
    document.querySelectorAll('.motion-pending,.motion-visible,.enter-initial').forEach(el => el.classList.remove('motion-pending','motion-visible','enter-initial'));
  }
  startMotion();
  document.addEventListener('focusin', e => {
    const pending = e.target.closest('.motion-pending');
    if (pending) reveal(pending);
  });
  reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) stopMotion(); });

  const carousel = document.querySelector('.hero-carousel');
  if (carousel) {
    const slides = [...carousel.querySelectorAll('.slide')];
    const dots = [...carousel.querySelectorAll('.dot')];
    const frame = carousel.querySelector('.carousel-frame');
    const pause = carousel.querySelector('.pause');
    const caption = carousel.querySelector('figcaption');
    const controls = carousel.querySelector('.carousel-controls');
    let index = 0, timer, manualPause = reducedMotion.matches, hover = false, focused = false, onScreen = true;
    const pauseIcon = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2h3v12H4zm5 0h3v12H9z"/></svg>';
    const playIcon = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 2.5 13 8l-8 5.5z"/></svg>';
    controls.hidden = false;
    function paintPause() {
      pause.setAttribute('aria-label', manualPause ? 'Play slideshow' : 'Pause slideshow');
      pause.innerHTML = manualPause ? playIcon : pauseIcon;
    }
    function slideTo(n) {
      index = (n + slides.length) % slides.length;
      slides.forEach((s,i) => {
        s.classList.toggle('active',i===index);
        if (i===index) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden','true');
      });
      dots.forEach((d,i) => d.setAttribute('aria-current',String(i===index)));
      caption.textContent = slides[index].dataset.caption;
    }
    function schedule() {
      clearTimeout(timer);
      if (!manualPause && !reducedMotion.matches && !hover && !focused && onScreen && !document.hidden) {
        timer = setTimeout(() => { slideTo(index+1); schedule(); },6500);
      }
    }
    function manualSelect(n) { slideTo(n); schedule(); }
    dots.forEach((d,i) => d.addEventListener('click', () => manualSelect(i)));
    pause.addEventListener('click', () => {
      manualPause = !manualPause;
      // User may manually advance slides under reduced motion, but no automatic motion.
      if (reducedMotion.matches) manualPause = true;
      paintPause(); schedule();
    });
    carousel.addEventListener('pointerenter', e => { if (e.pointerType==='mouse') { hover=true; schedule(); } });
    carousel.addEventListener('pointerleave', () => { hover=false; schedule(); });
    carousel.addEventListener('focusin', () => { focused=true; schedule(); });
    carousel.addEventListener('focusout', e => { if (!carousel.contains(e.relatedTarget)) { focused=false; schedule(); } });
    document.addEventListener('visibilitychange', schedule);
    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) manualPause=true;
      pause.hidden = reducedMotion.matches;
      paintPause(); schedule();
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => { onScreen=entry.isIntersecting; schedule(); }, {threshold:.15}).observe(frame);
    let touchStart;
    frame.addEventListener('touchstart', e => { const t=e.changedTouches[0]; touchStart={x:t.clientX,y:t.clientY}; },{passive:true});
    frame.addEventListener('touchend', e => {
      if (!touchStart) return;
      const t=e.changedTouches[0], dx=t.clientX-touchStart.x, dy=t.clientY-touchStart.y;
      if (Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.4) manualSelect(index+(dx<0?1:-1));
      touchStart=null;
    },{passive:true});
    frame.addEventListener('touchcancel', () => { touchStart=null; },{passive:true});
    pause.hidden=reducedMotion.matches;
    paintPause(); schedule();
  }

  // Static enquiry: compose a draft locally instead of claiming a server sent a message.
  const enquiry = document.querySelector('#contact-enquiry');
  if (enquiry) {
    enquiry.addEventListener('submit', event => {
      event.preventDefault();
      const values = new FormData(enquiry);
      const name = String(values.get('name') || '').trim();
      const email = String(values.get('email') || '').trim();
      const message = String(values.get('message') || '').trim();
      const subject = 'Website enquiry — IICD Center';
      const body = 'Name: ' + name + '\r\nEmail: ' + email + '\r\n\r\n' + message;
      window.location.href = 'mailto:nduwhite@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  }

  const dialog = document.querySelector('#photo-dialog');
  if (dialog) {
    const picture = dialog.querySelector('img'), caption = dialog.querySelector('figcaption');
    document.querySelectorAll('[data-photo]').forEach(button => button.addEventListener('click', () => {
      const img=button.querySelector('img');
      picture.src=img.src; picture.alt=img.alt;
      caption.textContent=button.parentElement.querySelector('figcaption').textContent;
      dialog.showModal();
    }));
    dialog.querySelector('button').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => { if (event.target===dialog) dialog.close(); });
  }
})();
