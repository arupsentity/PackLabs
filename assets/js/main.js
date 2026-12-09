/* Pack Labs: progressive enhancement only; the site works without JS. */
(function () {
  var doc = document.documentElement;
  doc.classList.add('js');

  // Mobile nav
  var toggle = document.querySelector('.nav-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = document.body.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('nav-open')) {
        document.body.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  // Header shadow on scroll
  var header = document.querySelector('.site-header');
  var onScroll = function () { if (header) header.classList.toggle('is-stuck', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Case study filters
  var chips = document.querySelectorAll('[data-filter]');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      chips.forEach(function (c) { var on = c === chip; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', String(on)); });
      document.querySelectorAll('#case-grid .card').forEach(function (card) {
        card.hidden = f !== 'all' && (card.getAttribute('data-tags') || '').indexOf(f) === -1;
      });
    });
  });

  // Reveal on scroll
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var els = document.querySelectorAll('.section .h2, .card, .step, .insight, .offer__item, .story, .gallery figure, .stat, .quad, .takeaway');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) { el.classList.add('reveal'); io.observe(el); } });
  }

  // Enquiry forms
  document.querySelectorAll('form.form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = form.querySelector('.form__msg');
      var data = new FormData(form);
      if (data.get('website')) return; // honeypot
      var ok = true;
      form.querySelectorAll('[required]').forEach(function (el) {
        var bad = !el.value.trim() || (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value));
        el.setAttribute('aria-invalid', String(bad));
        if (bad) ok = false;
      });
      if (!ok) { msg.className = 'form__msg err'; msg.textContent = 'Please fill in your name, a valid email and your project details.'; return; }
      var endpoint = form.getAttribute('data-endpoint');
      if (endpoint) {
        msg.className = 'form__msg'; msg.textContent = 'Sending…';
        fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
          .then(function (r) { if (!r.ok) throw new Error(); form.reset(); msg.className = 'form__msg ok'; msg.textContent = 'Thank you! We will get back to you shortly.'; })
          .catch(function () { msg.className = 'form__msg err'; msg.textContent = 'Something went wrong. Please email us directly.'; });
      } else {
        var body = ['Name: ' + data.get('name'), 'Email: ' + data.get('email'), 'Company: ' + (data.get('company') || '-'), data.get('phone') ? 'Phone: ' + data.get('phone') : '', data.get('category_product') ? 'Category / Product: ' + data.get('category_product') : '', data.get('connect_time') ? 'Preferred time to connect: ' + data.get('connect_time') : '', '', 'Project details:', data.get('details')].filter(function (x) { return x !== ''; }).join('\n');
        window.location.href = 'mailto:' + form.getAttribute('data-email') + '?subject=' + encodeURIComponent('Project enquiry from ' + data.get('name')) + '&body=' + encodeURIComponent(body);
        msg.className = 'form__msg ok'; msg.textContent = 'Opening your email app to send the enquiry…';
      }
    });
  });
})();

// Home hero carousel: changes automatically; dots and swipe also work. Pauses only for keyboard focus and hidden tabs.
(function () {
  var root = document.querySelector('.hero-carousel');
  if (!root) return;
  var slides = root.querySelectorAll('.slide');
  var dots = root.querySelectorAll('.hero-carousel__dots button');
  var cur = 0, timer = null, DELAY = 6000;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function go(n) {
    cur = (n + slides.length) % slides.length;
    slides.forEach(function (s, i) {
      var on = i === cur;
      s.classList.toggle('is-on', on);
      s.setAttribute('aria-hidden', String(!on));
      s.querySelectorAll('a, button').forEach(function (el) { el.tabIndex = on ? 0 : -1; });
    });
    dots.forEach(function (d, i) { d.classList.toggle('is-on', i === cur); d.setAttribute('aria-selected', String(i === cur)); });
  }
  function stop() { clearInterval(timer); timer = null; }
  function play() { if (reduce) return; stop(); timer = setInterval(function () { go(cur + 1); }, DELAY); }
  dots.forEach(function (d, i) { d.addEventListener('click', function () { go(i); play(); }); });
  root.addEventListener('focusin', stop);
  root.addEventListener('focusout', play);
  root.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') go(cur - 1); if (e.key === 'ArrowRight') go(cur + 1); });
  var x0 = null;
  root.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; stop(); }, { passive: true });
  root.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1));
    play();
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else play(); });
  go(0); play();
})();
