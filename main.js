/* ============================================================
   Caister Festival — main.js
   Small script loaded on every page. Runs once the page has loaded.
   ============================================================ */

/* ---------- SETTINGS: change these each year ----------
   Times are UK summer time (+01:00).
   If the dates change, also update the "Add to Calendar" links in index.html
   and the file downloads/caister-festival-2027.ics */
const FESTIVAL_START = new Date('2027-06-26T11:30:00+01:00');
const FESTIVAL_END   = new Date('2027-06-27T16:00:00+01:00');
const FULL_COUNTDOWN_DAYS = 14;   // show hours, mins and secs once it's this close (just days before that)
const ANALYTICS_ID   = 'G-6C4787DRF9';

document.addEventListener('DOMContentLoaded', () => {

  /* ----------------------------------------------------------
     1. NAV SCROLL SHADOW — deepen nav shadow on scroll
  ---------------------------------------------------------- */
  // requestAnimationFrame + "ticking" means we only update once per frame,
  // so scrolling stays smooth on slower phones.
  const nav = document.querySelector('nav');
  if (nav) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          nav.classList.toggle('scrolled', window.scrollY > 10);
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  /* ----------------------------------------------------------
     2. PHONE MENU — "Menu" button opens/closes the link list
  ---------------------------------------------------------- */
  const toggle = document.querySelector('.nav-toggle');
  if (nav && toggle) {
    const setOpen = (open) => {
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open);   // tells screen readers if it's open
    };
    toggle.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
    // Close it with the Escape key or by tapping anywhere outside the menu
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
    document.addEventListener('click', e => { if (!nav.contains(e.target)) setOpen(false); });
  }

  /* ----------------------------------------------------------
     3. ACTIVE NAV LINK — highlight current page
  ---------------------------------------------------------- */
  // Compare each menu link with the current URL (ignoring trailing slashes)
  // and give the matching one the "active" class.
  const pathname = window.location.pathname.replace(/\/$/, '') || '';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href').replace(/\/$/, '') || '';
    if (href === pathname || (href === '' && pathname === '')) {
      link.classList.add('active');
    }
  });

  /* ----------------------------------------------------------
     4. COUNTDOWN — homepage only
  ---------------------------------------------------------- */
  const countdown = document.getElementById('countdown');
  if (countdown) {
    let timer;
    const showMessage = (text) => {
      clearInterval(timer);
      countdown.className = 'countdown countdown-message';
      countdown.textContent = text;
    };
    // Draw the boxes only when the layout changes (days only → full countdown)
    let layout = '';
    const setLayout = (name, units) => {
      if (layout === name) return;
      layout = name;
      countdown.className = 'countdown countdown-' + name;
      countdown.innerHTML = units.map(unit =>
        '<div class="cd-box"><b data-unit="' + unit + '"></b><span data-name="' + unit + '">' + unit + '</span></div>').join('');
    };
    const update = () => {
      const now = Date.now();
      if (now >= FESTIVAL_END)   return showMessage('💛 Thank you for coming to Caister Festival!');
      if (now >= FESTIVAL_START) return showMessage('🎉 It\'s festival weekend — come and join us!');
      const secs = Math.floor((FESTIVAL_START - now) / 1000);
      if (secs > FULL_COUNTDOWN_DAYS * 86400) {
        // Count calendar days, so it changes at midnight like people expect
        const midnight = (time) => { const d = new Date(time); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); };
        const days = Math.round((midnight(FESTIVAL_START) - midnight(now)) / 86400000);
        setLayout('days', ['days']);
        countdown.querySelector('[data-unit]').textContent = days;
        countdown.querySelector('[data-name]').textContent = 'days to go!';
        return;
      }
      setLayout('full', ['days', 'hours', 'mins', 'secs']);
      const parts = {
        days: Math.floor(secs / 86400),
        hours: Math.floor(secs / 3600) % 24,
        mins: Math.floor(secs / 60) % 60,
        secs: secs % 60
      };
      Object.keys(parts).forEach(key => {
        countdown.querySelector('[data-unit="' + key + '"]').textContent = parts[key];
      });
    };
    countdown.setAttribute('role', 'timer');
    countdown.setAttribute('aria-label', 'Countdown to the festival');
    timer = setInterval(update, 1000);
    update();
    countdown.hidden = false;
  }

  /* ----------------------------------------------------------
     5. ADD TO CALENDAR — close the list when finished with it
  ---------------------------------------------------------- */
  const cal = document.querySelector('.cal');
  if (cal) {
    document.addEventListener('click', e => {
      if (!cal.contains(e.target) || e.target.closest('.cal-menu a')) cal.open = false;
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') cal.open = false; });
  }

  /* ----------------------------------------------------------
     PAUSE ANIMATIONS that have scrolled off screen (saves battery)
  ---------------------------------------------------------- */
  if ('IntersectionObserver' in window) {
    const watcher = new IntersectionObserver(items => items.forEach(item =>
      item.target.classList.toggle('paused', !item.isIntersecting)));
    document.querySelectorAll('.bg-canvas, .seaside').forEach(scene => watcher.observe(scene));
  }

  /* ----------------------------------------------------------
     6. COOKIE CHOICE + GOOGLE ANALYTICS
     Google Analytics only loads after someone presses "Accept".
     Previews and test copies are never counted: only the real
     website address sends anything to Google.
  ---------------------------------------------------------- */
  const CHOICE_KEY = 'cf-analytics';
  const isLiveSite = /(^|\.)caisterfestival\.co\.uk$/.test(location.hostname);
  let analyticsOn = false;

  // Some browsers block saved settings, so never let that break the page
  const readChoice = () => { try { return localStorage.getItem(CHOICE_KEY); } catch (e) { return null; } };
  const saveChoice = (value) => { try { localStorage.setItem(CHOICE_KEY, value); } catch (e) {} };

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  const startAnalytics = () => {
    window['ga-disable-' + ANALYTICS_ID] = false;
    if (analyticsOn) return;
    analyticsOn = true;
    if (!isLiveSite) return;
    if (!document.getElementById('ga-script')) {
      const script = document.createElement('script');
      script.id = 'ga-script';
      script.async = true;
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + ANALYTICS_ID;
      document.head.appendChild(script);
      gtag('js', new Date());
      gtag('config', ANALYTICS_ID);
    }
  };

  const stopAnalytics = () => {
    analyticsOn = false;
    window['ga-disable-' + ANALYTICS_ID] = true;
    // Remove any Analytics cookies already on this device
    document.cookie.split(';').map(c => c.split('=')[0].trim()).filter(n => /^_ga/.test(n)).forEach(name => {
      ['', '; domain=.caisterfestival.co.uk', '; domain=' + location.hostname].forEach(domain => {
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + domain;
      });
    });
  };

  const showCookieBar = (moveFocus) => {
    if (document.querySelector('.cookie-bar')) return;
    const bar = document.createElement('div');
    bar.className = 'cookie-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Cookie choice');
    bar.innerHTML =
      '<p>🍪 Can we use cookies to count visits and see what\'s useful? <a href="/privacy/">Find out more</a></p>' +
      '<div class="cookie-btns">' +
        '<button type="button" class="btn btn-navy" data-choice="no">No thanks</button>' +
        '<button type="button" class="btn btn-navy" data-choice="yes">Accept</button>' +
      '</div>';
    bar.addEventListener('click', e => {
      const button = e.target.closest('[data-choice]');
      if (!button) return;
      saveChoice(button.dataset.choice);
      if (button.dataset.choice === 'yes') startAnalytics(); else stopAnalytics();
      bar.remove();
    });
    document.body.appendChild(bar);
    if (moveFocus) bar.querySelector('button').focus();
  };

  const choice = readChoice();
  if (choice === 'yes') startAnalytics();
  else {
    stopAnalytics();
    if (choice !== 'no') showCookieBar(false);
  }
  document.querySelectorAll('[data-cookie-settings]').forEach(button =>
    button.addEventListener('click', () => showCookieBar(true)));

  /* ----------------------------------------------------------
     7. COUNT IMPORTANT CLICKS
     Any link with data-track="event_name" is counted in Google
     Analytics. data-label="..." is optional extra detail, such as
     which sponsor was clicked. Email links are counted automatically.
  ---------------------------------------------------------- */
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href]');
    if (!link || !analyticsOn) return;
    const isEmail = link.protocol === 'mailto:';
    const name = link.dataset.track || (isEmail ? 'email_click' : '');
    if (!name) return;
    const details = link.dataset.label ? { label: link.dataset.label } : {};
    if (isLiveSite) gtag('event', name, details);
    else console.log('[test copy, not sent to Google]', name, details);
  });

});
