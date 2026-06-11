/* =====================================================================
   GROUP 18 · Cloud Computing
   script.js — nav, scroll reveals, counters, mobile menu, form
   ===================================================================== */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* active nav link + footer year */
  document.addEventListener('DOMContentLoaded', function () {
    var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      if (a.getAttribute('data-nav') === page) a.classList.add('active');
    });
    var yr = document.getElementById('year');
    if (yr) yr.textContent = new Date().getFullYear();
  });

  /* back-to-top visibility */
  var toTop = document.querySelector('.to-top');
  window.addEventListener('scroll', function () {
    if (toTop) toTop.classList.toggle('show', window.scrollY > 600);
  }, { passive: true });
  if (toTop) toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });

  /* mobile drawer */
  var burger = document.querySelector('.burger');
  var drawer = document.querySelector('.drawer');
  function toggleDrawer(force) {
    var open = force !== undefined ? force : !drawer.classList.contains('open');
    drawer.classList.toggle('open', open);
    burger.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    burger.setAttribute('aria-expanded', open);
  }
  if (burger && drawer) {
    burger.addEventListener('click', function () { toggleDrawer(); });
    drawer.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { toggleDrawer(false); });
    });
  }

  /* scroll reveal */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          var d = e.target.getAttribute('data-delay');
          if (d) e.target.style.transitionDelay = d + 'ms';
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* count-up stats */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var suffix = el.getAttribute('data-suffix') || '';
    var pad = el.getAttribute('data-pad') === 'true';
    var dur = 1400, start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var val = Math.round(target * (1 - Math.pow(1 - p, 3)));
      el.textContent = (pad && val < 10 ? '0' + val : val) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll('[data-count]');
  if (counters.length && 'IntersectionObserver' in window && !reduce) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animateCount(e.target); co.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { co.observe(c); });
  } else {
    counters.forEach(function (c) {
      var pad = c.getAttribute('data-pad') === 'true';
      var t = parseFloat(c.getAttribute('data-count'));
      c.textContent = (pad && t < 10 ? '0' + t : t) + (c.getAttribute('data-suffix') || '');
    });
  }

  /* "Meet the group" smooth scroll + brief highlight */
  document.querySelectorAll('[data-scrollto]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      var target = document.querySelector(btn.getAttribute('data-scrollto'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        target.classList.remove('pulse');
        void target.offsetWidth;
        target.classList.add('pulse');
      }
    });
  });

  /* contact form validation + fake submit */
  var form = document.getElementById('contactForm');
  if (form) {
    var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    function setErr(f) { f.classList.add('invalid'); }
    function clearErr(f) { f.classList.remove('invalid'); }

    form.querySelectorAll('input,textarea').forEach(function (input) {
      input.addEventListener('input', function () { clearErr(input.closest('.field')); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      var name = form.querySelector('#name');
      var email = form.querySelector('#email');
      var msg = form.querySelector('#message');

      if (!name.value.trim()) { setErr(name.closest('.field')); ok = false; }
      if (!emailRe.test(email.value.trim())) { setErr(email.closest('.field')); ok = false; }
      if (msg.value.trim().length < 10) { setErr(msg.closest('.field')); ok = false; }

      if (!ok) {
        var bad = form.querySelector('.invalid');
        if (bad) bad.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
        return;
      }

      var btn = form.querySelector('button[type="submit"]');
      var label = btn.innerHTML;
      btn.disabled = true; btn.textContent = 'Sending…';
      setTimeout(function () {
        form.reset();
        btn.disabled = false; btn.innerHTML = label;
        var toast = document.getElementById('toast');
        if (toast) {
          toast.classList.add('show');
          setTimeout(function () { toast.classList.remove('show'); }, 4000);
        }
      }, 800);
    });
  }
})();
