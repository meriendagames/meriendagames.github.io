(() => {
  // Only measure visits to the public catalogue, never a preview or local test.
  if (location.hostname !== 'meriendagames.github.io') return;
  const id = 'G-DR8P4S0W21';
  const key = 'merienda-analytics-v1';
  const settings = document.getElementById('cookie-settings');
  const notice = document.getElementById('analytics-choice');
  const accept = document.getElementById('allow-analytics');
  const decline = document.getElementById('decline-analytics');
  let enabled = false;
  let loaded = false;

  function gtag() { window.dataLayer.push(arguments); }

  function apply(choice) {
    enabled = choice === 'allow';
    window['ga-disable-' + id] = !enabled;
    accept.setAttribute('aria-pressed', String(enabled));
    decline.setAttribute('aria-pressed', String(choice === 'deny'));
    notice.hidden = enabled || choice === 'deny';
    if (!enabled) {
      for (const name of ['_ga', '_ga_' + id.slice(2)]) {
        document.cookie = name + '=; Path=/; Max-Age=0; SameSite=Lax';
      }
      return;
    }
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    gtag('js', new Date());
    gtag('config', id, {
      cookie_domain: 'none',
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.appendChild(tag);
  }

  function choose(choice) {
    try { localStorage.setItem(key, choice); } catch { /* This page only. */ }
    apply(choice);
    if (returnFocus) settings.focus({ preventScroll: true });
    returnFocus = false;
  }

  let returnFocus = false;
  settings.hidden = false;
  settings.addEventListener('click', () => {
    returnFocus = true;
    notice.hidden = false;
    decline.focus();
  });
  accept.addEventListener('click', () => choose('allow'));
  decline.addEventListener('click', () => choose('deny'));
  function restore() {
    let choice;
    try { choice = localStorage.getItem(key); } catch { /* Ask before loading. */ }
    apply(choice);
  }
  restore();
  window.addEventListener('storage', e => { if (e.key === key || e.key === null) restore(); });
  window.addEventListener('pageshow', e => { if (e.persisted) restore(); });

  function storeClick(event) {
    if (!enabled || event.defaultPrevented) return;
    const link = event.target.closest('.stores a[href]');
    if (!link) return;
    const game = link.closest('article')?.querySelector('h2')?.textContent.trim();
    const store = { 'play.google.com': 'Google Play', 'apps.apple.com': 'App Store' }[link.hostname];
    if (game && store) {
      gtag('event', 'store_click', { send_to: id, game_name: game, store_name: store });
    }
  }
  document.addEventListener('click', storeClick);
  document.addEventListener('auxclick', e => { if (e.button === 1) storeClick(e); });
})();
