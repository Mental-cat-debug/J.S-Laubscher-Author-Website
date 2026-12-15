/* Author website behaviour: theme, menu, scroll effects, form checks. */
(function () {
  var root = document.documentElement;
  root.classList.add('js');

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----- Dark / light theme ----- */
  var themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    var syncTheme = function () {
      var dark = root.getAttribute('data-theme') === 'dark';
      themeBtn.setAttribute('aria-pressed', dark ? 'true' : 'false');
      themeBtn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    };
    syncTheme();
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      syncTheme();
    });
  }

  /* ----- Mobile menu ----- */
  var menuBtn = document.getElementById('menu-toggle');
  var nav = document.getElementById('site-nav');
  if (menuBtn && nav) {
    var setMenu = function (open) {
      nav.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    menuBtn.addEventListener('click', function () {
      setMenu(!nav.classList.contains('open'));
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') setMenu(false);
    });
    document.addEventListener('click', function (e) {
      if (!nav.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
    });
  }

  /* ----- Header shadow and reading progress ----- */
  var header = document.querySelector('.site-header');
  var bar = document.querySelector('.progress');
  var ticking = false;
  function onScroll() {
    var y = window.pageYOffset || root.scrollTop;
    if (header) header.classList.toggle('scrolled', y > 8);
    if (bar) {
      var max = root.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ----- Scroll reveal ----- */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var targets = document.querySelectorAll('main > section, main .book, main .post, .hero-text, .hero .book-cover, .contact-aside');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    targets.forEach(function (el) {
      el.classList.add('reveal');
      io.observe(el);
    });
  }

  /* ----- Footer year ----- */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ----- Contact form checks ----- */
  var form = document.getElementById('contact-form');
  if (form) {
    var status = document.getElementById('form-status');
    var messages = {
      name: 'Please tell me your name.',
      email: 'Please enter a valid email address.',
      message: 'Please write a message.'
    };
    var check = function (field) {
      var err = document.getElementById(field.id + '-error');
      var ok = field.checkValidity();
      field.classList.toggle('invalid', !ok);
      field.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (err) err.textContent = ok ? '' : (messages[field.id] || 'This field is required.');
      return ok;
    };
    var fields = form.querySelectorAll('input, textarea');
    fields.forEach(function (f) {
      f.addEventListener('blur', function () { check(f); });
      f.addEventListener('input', function () { if (f.classList.contains('invalid')) check(f); });
    });
    form.noValidate = true;
    form.addEventListener('submit', function (e) {
      var firstBad = null;
      fields.forEach(function (f) { if (!check(f) && !firstBad) firstBad = f; });
      if (firstBad) {
        e.preventDefault();
        status.textContent = '';
        firstBad.focus();
        return;
      }
      var action = form.getAttribute('action') || '';
      if (action.indexOf('mailto:') === 0) {
        /* Open the visitor's email app with the message ready to send */
        e.preventDefault();
        var to = action.replace('mailto:', '');
        var name = form.elements.name.value.trim();
        var from = form.elements.email.value.trim();
        var body = 'Name: ' + name + '\nEmail: ' + from + '\n\n' + form.elements.message.value.trim();
        var url = 'mailto:' + to +
          '?subject=' + encodeURIComponent('Website message from ' + name) +
          '&body=' + encodeURIComponent(body);
        var link = document.createElement('a');
        link.href = url;
        document.body.appendChild(link);
        link.click();
        link.remove();
        status.textContent = 'Opening your email app with your message ready to send. If nothing opens, please email ' + to + ' directly.';
      } else if (action === '#') {
        e.preventDefault();
        status.textContent = 'Your details look good, but this form is not connected yet. Set its action in contact.html.';
      }
    });
  }
})();
