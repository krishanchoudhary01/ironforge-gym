(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Hero video: keep autoplay, fall back to poster */
  var video = $('#heroVideo');
  if (video) {
    video.muted = true;
    var p = video.play();
    if (p && p.catch) p.catch(function () { /* poster stays visible */ });
    video.addEventListener('error', function () { video.style.display = 'none'; });
  }

  /* Nav: sticky state, active link, mobile menu */
  var nav = $('#nav'), toTop = $('#toTop');
  function onScroll() {
    var y = window.scrollY;
    nav.classList.toggle('scrolled', y > 40);
    toTop.classList.toggle('show', y > 900);
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  var burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 1080) setMenu(false); });

  var links = $$('.nav-link');
  var secs = links.map(function (l) { return $(l.getAttribute('href')); });
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) links.forEach(function (l) {
          l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { if (s) spy.observe(s); });
  }
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

  /* Read more */
  var moreBtn = $('#moreBtn'), more = $('#more');
  moreBtn.addEventListener('click', function () {
    var open = moreBtn.getAttribute('aria-expanded') === 'true';
    moreBtn.setAttribute('aria-expanded', !open);
    more.style.maxHeight = open ? '0' : more.scrollHeight + 'px';
    $('span', moreBtn).textContent = open ? 'Read more' : 'Show less';
  });

  /* Prefill contact form from program / plan buttons */
  $$('[data-plan],[data-program]').forEach(function (a) {
    a.addEventListener('click', function () {
      var v = a.getAttribute('data-plan') || a.getAttribute('data-program');
      var sel = $('#interest');
      Array.prototype.forEach.call(sel.options, function (o) { if (o.text === v) sel.value = o.value || o.text; });
    });
  });

  /* FAQ accordion */
  $$('.faq button').forEach(function (b) {
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') === 'true';
      $$('.faq button').forEach(function (o) {
        o.setAttribute('aria-expanded', 'false');
        document.getElementById(o.getAttribute('aria-controls')).style.maxHeight = '0';
      });
      if (!open) {
        b.setAttribute('aria-expanded', 'true');
        var a = document.getElementById(b.getAttribute('aria-controls'));
        a.style.maxHeight = a.scrollHeight + 'px';
      }
    });
  });

  /* Testimonial slider */
  var track = $('#track'), slides = $$('.slide', track), dots = $$('.dot'), idx = 0, timer;
  function go(i) {
    idx = (i + slides.length) % slides.length;
    track.style.transform = 'translateX(' + (-100 * idx) + '%)';
    dots.forEach(function (d, n) { d.setAttribute('aria-current', n === idx); });
    slides.forEach(function (s, n) { s.setAttribute('aria-hidden', n !== idx); });
  }
  dots.forEach(function (d, n) { d.addEventListener('click', function () { go(n); start(); }); });
  function start() { clearInterval(timer); if (!reduce) timer = setInterval(function () { go(idx + 1); }, 6500); }
  var sl = $('#slider');
  sl.addEventListener('mouseenter', function () { clearInterval(timer); });
  sl.addEventListener('mouseleave', start);
  var sx = null;
  sl.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  sl.addEventListener('touchend', function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 40) { go(idx + (dx < 0 ? 1 : -1)); start(); }
    sx = null;
  });
  go(0); start();

  /* Lightbox */
  var items = $$('.gitem'), lb = $('#lightbox'), lbImg = $('#lbImg'), cur = 0, lastFocus;
  function show(i) {
    cur = (i + items.length) % items.length;
    var it = items[cur];
    lbImg.src = it.getAttribute('data-full');
    lbImg.alt = $('img', it).alt;
    $('#lbCount').textContent = (cur + 1) + ' / ' + items.length;
  }
  function openLb(i) { lastFocus = document.activeElement; show(i); lb.classList.add('open'); document.body.style.overflow = 'hidden'; $('#lbClose').focus(); }
  function closeLb() { lb.classList.remove('open'); document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
  items.forEach(function (it, i) { it.addEventListener('click', function () { openLb(i); }); });
  $('#lbClose').addEventListener('click', closeLb);
  $('#lbPrev').addEventListener('click', function () { show(cur - 1); });
  $('#lbNext').addEventListener('click', function () { show(cur + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') show(cur - 1);
    if (e.key === 'ArrowRight') show(cur + 1);
    if (e.key === 'Tab') { // simple focus trap
      var f = $$('button', lb), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* Form validation + Web3Forms submission */
  var form = $('#form');

  function check(f) {
    var el = $('input,select,textarea', f);
    var v = el.value.trim();
    var ok = true;

    if (el.required && !v) ok = false;
    else if (el.minLength > 0 && v.length < el.minLength) ok = false;
    else if (el.type === 'email') {
      ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    } else if (el.type === 'tel') {
      var d = v.replace(/\D/g, '');
      ok = d.length >= 8 && d.length <= 15 &&
           /^[+\d\s()-]+$/.test(v);
    }

    f.classList.toggle('invalid', !ok);
    el.setAttribute('aria-invalid', String(!ok));
    return ok;
  }

  $$('.field', form).forEach(function (f) {
    var el = $('input,select,textarea', f);
    el.addEventListener('blur', function () { check(f); });
    el.addEventListener('input', function () {
      if (f.classList.contains('invalid')) check(f);
    });
  });

  form.addEventListener('submit', async function (e) {
    e.preventDefault();

    var bad = $$('.field', form).filter(function (f) {
      return !check(f);
    });
    var status = $('#formOk');
    var submitBtn = $('button[type="submit"]', form);
    var originalText = submitBtn.innerHTML;

    if (bad.length) {
      status.classList.remove('show');
      $('input,select,textarea', bad[0]).focus();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';
    status.classList.remove('show');
    status.textContent = '';

    try {
      var response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: new FormData(form)
      });
      var result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Submission failed.');
      }

      status.textContent =
        'Thanks! Your enquiry has been submitted. We will contact you soon.';
      status.classList.add('show');
      form.reset();

      $$('.field', form).forEach(function (f) {
        f.classList.remove('invalid');
        $('input,select,textarea', f).removeAttribute('aria-invalid');
      });
    } catch (error) {
      status.textContent =
        'Sorry, your enquiry could not be sent. Please try again.';
      status.classList.add('show');
      console.error('Web3Forms error:', error);
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  });

  $('#year').textContent = new Date().getFullYear();

  /* GSAP animations (progressive: site works without the CDN) */
  var g = window.gsap;
  if (!g || reduce) return;
  g.registerPlugin(window.ScrollTrigger);

  var tl = g.timeline({ defaults: { ease: 'power3.out' } });
  tl.from('.hero-media video', { scale: 1.13, duration: 2.2, ease: 'power2.out' }, 0)
    .from('.eyebrow', { opacity: 0, y: 18, duration: .8 }, .25)
    .from('h1', { opacity: 0, y: 45, duration: 1.05 }, .4)
    .from('.subtitle', { opacity: 0, y: 22, duration: .9 }, .75)
    .from('.actions .btn', { opacity: 0, y: 18, duration: .7, stagger: .12 }, .95)
    .from('.stat', { opacity: 0, y: 16, duration: .7, stagger: .1 }, 1.05)
    .from('.scroll-cue', { opacity: 0, x: 15, duration: .7 }, 1.2);
  g.to('#heroMedia', { scale: 1.08, duration: 24, ease: 'sine.inOut', repeat: -1, yoyo: true });

  $$('.reveal').forEach(function (el) {
    g.from(el, {
      opacity: 0, y: 36, duration: .9, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true }
    });
  });
})();
