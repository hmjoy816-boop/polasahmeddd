/* ==========================================================
   Polas Ahmed — Local SEO site
   Vanilla JS: sticky header, mobile nav, FAQ accordion,
   scroll reveal, animated counters, contact form fallback.
   ========================================================== */

(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Sticky header on scroll ---------- */
  var header = document.getElementById('siteHeader');
  function onScroll() {
    if (window.scrollY > 12) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var menuToggle = document.getElementById('menuToggle');
  var mobileNav = document.getElementById('mobileNav');

  function closeMobileNav() {
    mobileNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
  }

  menuToggle.addEventListener('click', function () {
    var isOpen = mobileNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  });

  mobileNav.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', closeMobileNav);
  });

  /* ---------- FAQ accordion ---------- */
  var triggers = document.querySelectorAll('.accordion-trigger');
  triggers.forEach(function (trigger) {
    var panel = trigger.closest('.accordion-item').querySelector('.accordion-panel');
    panel.style.maxHeight = '0px';

    trigger.addEventListener('click', function () {
      var isOpen = trigger.getAttribute('aria-expanded') === 'true';

      // Close all others (single-open accordion)
      triggers.forEach(function (t) {
        if (t !== trigger) {
          t.setAttribute('aria-expanded', 'false');
          t.closest('.accordion-item').querySelector('.accordion-panel').style.maxHeight = '0px';
        }
      });

      if (isOpen) {
        trigger.setAttribute('aria-expanded', 'false');
        panel.style.maxHeight = '0px';
      } else {
        trigger.setAttribute('aria-expanded', 'true');
        panel.style.maxHeight = panel.scrollHeight + 'px';
      }
    });
  });

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in-view'); });
  }

  /* ---------- Animated counters (hero console) ---------- */
  var counters = document.querySelectorAll('.counter');
  function animateCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    if (prefersReducedMotion) {
      el.textContent = target;
      return;
    }
    var duration = 1200;
    var start = null;

    function step(timestamp) {
      if (!start) start = timestamp;
      var progress = Math.min((timestamp - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }
    requestAnimationFrame(step);
  }

  if (counters.length) {
    if ('IntersectionObserver' in window) {
      var counterIo = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              counterIo.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.4 }
      );
      counters.forEach(function (c) { counterIo.observe(c); });
    } else {
      counters.forEach(animateCounter);
    }
  }

  /* ---------- Contact form: graceful mailto fallback ---------- */
  var form = document.getElementById('contactForm');
  var formNote = document.getElementById('formNote');
  var FORM_ACTION_PLACEHOLDER = '[UPDATE:FORM-ACTION';

  if (form) {
    var actionAttr = form.getAttribute('action') || '';
    var isConfigured = actionAttr.indexOf(FORM_ACTION_PLACEHOLDER) === -1 && actionAttr.trim() !== '';

    if (!isConfigured) {
      formNote.textContent = 'This form isn\'t connected to a submission service yet — sending will open your email client instead. See the comment in the HTML to connect Formspree, Netlify Forms, or Google Forms.';

      form.addEventListener('submit', function (e) {
        e.preventDefault();

        var name = form.name.value.trim();
        var business = form.business.value.trim();
        var website = form.website.value.trim();
        var city = form.city.value.trim();
        var email = form.email.value.trim();
        var help = form.help.value.trim();
        var message = form.message.value.trim();

        var subject = 'Local SEO enquiry from ' + (name || 'website visitor');
        var bodyLines = [
          'Name: ' + name,
          'Business: ' + business,
          'Website: ' + website,
          'City / Service area: ' + city,
          'Email: ' + email,
          'Help needed: ' + help,
          '',
          'Message:',
          message
        ];

        var mailto =
          'mailto:polasahmed.me@gmail.com' +
          '?subject=' + encodeURIComponent(subject) +
          '&body=' + encodeURIComponent(bodyLines.join('\n'));

        window.location.href = mailto;
      });
    }
  }
})();
