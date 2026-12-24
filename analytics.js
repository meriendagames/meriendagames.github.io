(() => {
  // Only measure visits to the public catalogue, never a preview or local test.
  if (location.hostname !== 'meriendagames.github.io') return;
  const id = 'G-DR8P4S0W21';
  const key = 'merienda-analytics-v1';
  const settings = document.getElementById('cookie-settings');
  const notice = document.getElementById('analytics-choice');
  const accept = document.getElementById('allow-analytics');
  const decline = document.getElementById('decline-analytics');
  const noCookies = document.getElementById('no-cookies');
  let enabled = false;
  let cookies = false;
  let loaded = false;

  function gtag() { window.dataLayer.push(arguments); }

  function panel(open) {
    notice.hidden = !open;
    settings.setAttribute('aria-expanded', String(open));
    if (open) (notice.querySelector('[aria-pressed="true"]') || decline).focus();
  }

  function apply(choice) {
    // No saved preference means cookieless signals only. Preserve explicit opt-outs.
    enabled = choice !== 'deny' && (choice === 'allow' || choice === 'cookieless' ||
      !(navigator.globalPrivacyControl || navigator.doNotTrack === '1'));
    const hadCookies = cookies;
    cookies = enabled && choice === 'allow';
    window['ga-disable-' + id] = !enabled;
    accept.setAttribute('aria-pressed', String(cookies));
    decline.setAttribute('aria-pressed', String(!enabled));
    noCookies?.setAttribute('aria-pressed', String(enabled && !cookies));
    if (loaded && hadCookies !== cookies) {
      gtag('consent', 'update', { analytics_storage: cookies ? 'granted' : 'denied' });
    }
    if (!cookies && (hadCookies || choice === 'deny' || choice === 'cookieless')) {
      try {
        for (const name of ['_ga', '_ga_' + id.slice(2)]) {
          document.cookie = name + '=; Path=/; Max-Age=0; SameSite=Lax';
        }
      } catch { /* Cookies are blocked by the browser. */ }
    }
    if (!enabled || loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    gtag('consent', 'default', {
      analytics_storage: cookies ? 'granted' : 'denied', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    gtag('set', 'ads_data_redaction', true);
    gtag('js', new Date());
    gtag('config', id, {
      cookie_domain: 'none',
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_referrer: '',
      page_location: location.origin + location.pathname
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.appendChild(tag);
  }

  function choose(choice) {
    try { localStorage.setItem(key, choice); } catch { /* This page only. */ }
    apply(choice);
    panel(false);
    settings.focus({ preventScroll: true });
  }

  settings.hidden = false;
  settings.addEventListener('click', () => panel(notice.hidden));
  notice.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      panel(false);
      settings.focus();
    }
  });
  noCookies?.addEventListener('click', () => choose('cookieless'));
  accept.addEventListener('click', () => choose('allow'));
  decline.addEventListener('click', () => choose('deny'));
  function restore() {
    let choice;
    try { choice = localStorage.getItem(key); } catch { /* Use the same default without storage. */ }
    apply(choice);
  }
  restore();
  window.addEventListener('storage', e => { if (e.key === key || e.key === null) restore(); });
  window.addEventListener('pageshow', e => { if (e.persisted) restore(); });

  function storeClick(event) {
    if (!enabled || event.defaultPrevented) return;
    const link = event.target.closest('.stores a[href]');
    if (!link) return;
    const game = link.closest('.feature')?.getAttribute('aria-label') ||
      link.closest('article')?.querySelector('h2')?.textContent.trim();
    const store = { 'play.google.com': 'Google Play', 'apps.apple.com': 'App Store' }[link.hostname];
    if (game && store) {
      gtag('event', 'store_click', { send_to: id, game_name: game, store_name: store });
    }
  }
  document.addEventListener('click', storeClick);
  document.addEventListener('auxclick', e => { if (e.button === 1) storeClick(e); });
})();
