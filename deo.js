/* ===== DEO-ELITE MODEL SCHOOLS – interactivity ===== */
(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* Footer year */
  $('#year').textContent = new Date().getFullYear();

  /* Mobile menu */
  const burger = $('#burger'), menu = $('#menu');
  const setMenu = open => {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* Nav background, back-to-top, active link */
  const nav = $('#nav'), totop = $('#totop');
  const links = $$('.menu a[href^="#"]:not(.btn)');
  const onScroll = () => {
    nav.classList.toggle('solid', scrollY > 40);
    totop.classList.toggle('show', scrollY > 600);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  totop.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  ['home', 'about', 'academics', 'admissions', 'gallery', 'contact'].forEach(id => spy.observe($('#' + id)));

  /* Scroll-triggered reveal */
  const rev = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); rev.unobserve(e.target); }
  }), { threshold: .12 });
  $$('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 3) * 90 + 'ms'; rev.observe(el); });

  /* Gallery lightbox */
  const lb = $('#lightbox'), lbImg = $('#lb-img'), lbCap = $('#lb-cap'), closeBtn = $('#lb-close');
  let opener = null;
  const open = btn => {
    opener = btn;
    lbImg.src = btn.dataset.src; lbImg.alt = $('img', btn).alt; lbCap.textContent = btn.dataset.cap;
    lb.hidden = false; document.body.style.overflow = 'hidden'; closeBtn.focus();
  };
  const close = () => { lb.hidden = true; document.body.style.overflow = ''; opener && opener.focus(); };
  $$('.g').forEach(b => b.addEventListener('click', () => open(b)));
  closeBtn.addEventListener('click', close);
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) close(); });

  /* Form validation */
  const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  const phoneOk = v => /^[+\d][\d\s()-]{6,}$/.test(v);
  const check = f => {
    let ok = true;
    $$('input,textarea', f).forEach(i => {
      const v = i.value.trim(); let msg = '';
      if (!v) msg = 'This field is required.';
      else if (i.type === 'email' && !emailOk(v)) msg = 'Enter a valid email address.';
      else if (i.type === 'tel' && !phoneOk(v)) msg = 'Enter a valid phone number.';
      let er = i.nextElementSibling;
      if (msg) {
        ok = false; i.classList.add('invalid'); i.setAttribute('aria-invalid', 'true');
        if (!er || !er.classList.contains('err')) { er = document.createElement('span'); er.className = 'err'; i.after(er); }
        er.textContent = msg;
      } else {
        i.classList.remove('invalid'); i.removeAttribute('aria-invalid');
        if (er && er.classList.contains('err')) er.remove();
      }
    });
    return ok;
  };
  $$('form').forEach(f => {
    const status = $('.status', f);
    f.addEventListener('submit', e => {
      e.preventDefault();
      if (!check(f)) { status.textContent = 'Please correct the highlighted fields.'; $('.invalid', f)?.focus(); return; }
      /* TODO: connect to a backend or form service (e.g. Formspree) to deliver messages.
         Until then, open the visitor's email app with the message pre-filled. */
      const d = new FormData(f);
      const body = `Name: ${d.get('name')}\nPhone: ${d.get('phone')}\nEmail: ${d.get('email')}\n\n${d.get('message')}`;
      location.href = `mailto:elitemodelschools@yahoo.com?subject=${encodeURIComponent(d.get('subject'))}&body=${encodeURIComponent(body)}`;
      status.textContent = 'Thank you. Your email app should open so you can send the enquiry.';
      f.reset(); if (f.id === 'enquiry') f.subject.value = 'Admission enquiry';
    });
    f.addEventListener('input', e => { if (e.target.classList.contains('invalid')) check(f); });
  });
})();