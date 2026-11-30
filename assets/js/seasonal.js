// XPDevs seasonal theme
// Active every year from 1 December (00:00) to 30 December (23:59), in the visitor's local time.
// Adds .seasonal-theme to <html> and injects the small "Merry Christmas" bar above the topbar.
(function () {
  var START_MONTH = 11; // December
  var START_DAY = 1;
  var END_MONTH = 11; // December
  var END_DAY = 30;
  var DISMISS_KEY = 'xpdevs-christmas-bar';

  function windowFor(year) {
    return {
      start: new Date(year, START_MONTH, START_DAY, 0, 0, 0, 0),
      end: new Date(year, END_MONTH, END_DAY, 23, 59, 59, 999)
    };
  }

  function isInSeason(date) {
    var now = date || new Date();
    var w = windowFor(now.getFullYear());
    return now >= w.start && now <= w.end;
  }

  function nextWindowStart(date) {
    var now = date || new Date();
    var w = windowFor(now.getFullYear());
    return now > w.end ? windowFor(now.getFullYear() + 1).start : w.start;
  }

  // Absolute URL of the site root, worked out from this script's own src,
  // so the bar links correctly from nested pages (account/, download/, XGate/).
  function siteRoot() {
    var script = document.currentScript;
    if (script && script.src) {
      return script.src.replace(/assets\/js\/seasonal\.js.*$/, '');
    }
    return '/';
  }

  var active = isInSeason();
  var root = siteRoot();

  window.XPDevsSeason = {
    active: active,
    start: windowFor(new Date().getFullYear()).start,
    end: windowFor(new Date().getFullYear()).end,
    nextStart: nextWindowStart(),
    isInSeason: isInSeason
  };

  if (!active) return;

  document.documentElement.classList.add('seasonal-theme');

  function dismissed() {
    try {
      return localStorage.getItem(DISMISS_KEY) === String(new Date().getFullYear());
    } catch (e) {
      return false;
    }
  }

  var TREE =
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">' +
    '<path d="M12 1.5l1.6 2.6h-3.2L12 1.5z" fill="#c99a2e"/>' +
    '<path d="M12 5.2l4.1 5.6H7.9L12 5.2z" fill="#fdf6ec" fill-opacity=".95"/>' +
    '<path d="M12 9.4l5.4 7.2H6.6L12 9.4z" fill="#fdf6ec" fill-opacity=".8"/>' +
    '<rect x="11" y="16.6" width="2" height="4.2" rx=".6" fill="#c99a2e"/>' +
    '<circle cx="5" cy="7" r="1" fill="#fdf6ec" fill-opacity=".7"/>' +
    '<circle cx="19" cy="10.5" r="1" fill="#fdf6ec" fill-opacity=".5"/>' +
    '<circle cx="4.6" cy="13.5" r=".8" fill="#fdf6ec" fill-opacity=".45"/>' +
    '</svg>';

  function buildBar() {
    if (dismissed()) return;

    var bar = document.createElement('div');
    bar.className = 'seasonal-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Christmas message from XPDevs');
    bar.innerHTML =
      '<span class="seasonal-bar-art">' + TREE + '</span>' +
      '<span class="seasonal-bar-text">Merry Christmas from XPDevs</span>' +
      '<a class="seasonal-bar-link" href="' + root + 'christmas.html">Read our note</a>' +
      '<button class="seasonal-bar-close" type="button" aria-label="Dismiss Christmas message">' +
      '&times;</button>';

    bar.querySelector('.seasonal-bar-close').addEventListener('click', function () {
      try {
        localStorage.setItem(DISMISS_KEY, String(new Date().getFullYear()));
      } catch (e) {
        /* storage unavailable, just hide it for this page load */
      }
      bar.remove();
    });

    document.body.insertBefore(bar, document.body.firstChild);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildBar);
  } else {
    buildBar();
  }
})();
