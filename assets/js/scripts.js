// XPDevs shared navigation and theme
(function () {
  // Theme: remember the visitor's choice, default to light
  try {
    if (localStorage.getItem('xpdevs-theme') === 'dark') {
      document.body.classList.add('dark');
    }
  } catch (e) { /* storage unavailable */ }

  function syncThemeButtons() {
    var dark = document.body.classList.contains('dark');
    document.querySelectorAll('[data-theme-toggle]').forEach(function (button) {
      button.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
      button.setAttribute('aria-pressed', String(dark));
    });
  }

  function initTheme() {
    document.querySelectorAll('[data-theme-toggle]').forEach(function (button) {
      button.addEventListener('click', function () {
        var dark = document.body.classList.toggle('dark');
        try { localStorage.setItem('xpdevs-theme', dark ? 'dark' : 'light'); } catch (e) { /* storage unavailable */ }
        syncThemeButtons();
      });
    });
    syncThemeButtons();
  }

  // Footer copyright: show the start year through the current year
  function updateCopyrightYear() {
    document.querySelectorAll('[data-copyright-start]').forEach(function (el) {
      var start = parseInt(el.dataset.copyrightStart, 10);
      if (isNaN(start)) return;
      var now = new Date().getFullYear();
      var range = now > start ? start + '\u2013' + now : String(start);
      el.textContent = el.textContent.replace(/\d{4}(?:[\u2013-]\d{4})?/, range);
    });
  }

  function initNavigation() {
    initTheme();
    updateCopyrightYear();

    var hamburger = document.getElementById('navToggle') || document.getElementById('hamburger');
    var mobileNav = document.getElementById('mobileNav');
    var backdrop = document.getElementById('mobileNavBackdrop');

    // Close any open dropdown menus
    var dropdowns = Array.prototype.slice.call(document.querySelectorAll('.topbar .dropdown'));
    function closeDropdowns(except) {
      dropdowns.forEach(function (dropdown) {
        if (dropdown === except) return;
        dropdown.classList.remove('open');
        var toggle = dropdown.querySelector('.dropdown-toggle');
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
      });
    }

    if (hamburger && mobileNav) {
      if (!backdrop) {
        backdrop = document.createElement('div');
        backdrop.className = 'mobile-nav-backdrop';
        backdrop.id = 'mobileNavBackdrop';
        document.body.insertBefore(backdrop, mobileNav);
      }

      var setNavState = function (open) {
        hamburger.classList.toggle('active', open);
        mobileNav.classList.toggle('open', open);
        backdrop.classList.toggle('open', open);
        hamburger.setAttribute('aria-expanded', String(open));
        hamburger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        document.body.style.overflow = open ? 'hidden' : '';
        if (open) closeDropdowns(null);
      };

      hamburger.addEventListener('click', function () {
        setNavState(!mobileNav.classList.contains('open'));
      });

      backdrop.addEventListener('click', function () {
        setNavState(false);
      });

      mobileNav.addEventListener('click', function (event) {
        if (event.target.closest('a')) setNavState(false);
      });

      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && mobileNav.classList.contains('open')) {
          setNavState(false);
          hamburger.focus();
        }
      });

      window.addEventListener('resize', function () {
        if (window.innerWidth >= 1024 && mobileNav.classList.contains('open')) {
          setNavState(false);
        }
      });
    }

    // Dropdown menus in the top bar: click to open, arrow keys to move, Escape to close
    dropdowns.forEach(function (dropdown) {
      var toggle = dropdown.querySelector('.dropdown-toggle');
      var menu = dropdown.querySelector('.dropdown-content');
      if (!toggle || !menu) return;
      var items = Array.prototype.slice.call(menu.querySelectorAll('a'));

      function openMenu(focusFirst) {
        closeDropdowns(dropdown);
        dropdown.classList.add('open');
        toggle.setAttribute('aria-expanded', 'true');
        if (focusFirst && items.length) items[0].focus();
      }

      function closeMenu(refocus) {
        dropdown.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        if (refocus) toggle.focus();
      }

      toggle.addEventListener('click', function (event) {
        event.stopPropagation();
        if (dropdown.classList.contains('open')) closeMenu(false);
        else openMenu(false);
      });

      toggle.addEventListener('keydown', function (event) {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          openMenu(true);
        }
      });

      menu.addEventListener('keydown', function (event) {
        var index = items.indexOf(document.activeElement);
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          items[(index + 1) % items.length].focus();
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          items[(index - 1 + items.length) % items.length].focus();
        } else if (event.key === 'Home') {
          event.preventDefault();
          items[0].focus();
        } else if (event.key === 'End') {
          event.preventDefault();
          items[items.length - 1].focus();
        } else if (event.key === 'Escape') {
          event.preventDefault();
          closeMenu(true);
        }
      });

      menu.addEventListener('click', function (event) {
        if (event.target.closest('a')) closeMenu(false);
      });

      // Close when keyboard focus leaves the menu
      dropdown.addEventListener('focusout', function () {
        window.setTimeout(function () {
          if (!dropdown.contains(document.activeElement)) closeMenu(false);
        }, 0);
      });
    });

    document.addEventListener('click', function (event) {
      if (!event.target.closest('.topbar .dropdown')) closeDropdowns(null);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeDropdowns(null);
    });

    // Mark the current page in the navigation
    var path = window.location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/') || '/';
    if (path.length > 1) path = path.replace(/\/$/, '');

    function cleanHref(href) {
      if (!href || href.charAt(0) !== '/' || href.indexOf('#') > -1) return null;
      return href.replace(/\.html$/, '').replace(/\/$/, '') || '/';
    }

    document.querySelectorAll('.topbar a[href], .mobile-nav a[href]').forEach(function (link) {
      var clean = cleanHref(link.getAttribute('href'));
      if (clean === null || clean !== path) return;
      link.classList.add('active');
      if (link.closest('.topbar-center') || link.closest('.mobile-nav')) {
        link.setAttribute('aria-current', 'page');
      }
      var dropdown = link.closest('.topbar .dropdown');
      if (dropdown) {
        var toggle = dropdown.querySelector('.dropdown-toggle');
        if (toggle) {
          toggle.classList.add('active');
          toggle.setAttribute('aria-current', 'true');
        }
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNavigation);
  } else {
    initNavigation();
  }
})();
