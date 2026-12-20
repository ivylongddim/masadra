// GA4 events share the personal site stream. Never send user-entered values or query strings.
(() => {
  if (typeof window.gtag !== 'function') return;
  const send = (name, params = {}) => window.gtag('event', name, {site_section:'masadra', ...params});
  const trackMatch = location.pathname.match(/\/tracks\/([a-z0-9-]+)\/?$/);
  if (trackMatch) send('view_music_track', {track_slug:trackMatch[1]});
  else if (/\/albums\/[a-z0-9-]+\/?$/.test(location.pathname)) send('view_music_album');
  document.addEventListener('click', event => {
    const target = event.target instanceof Element ? event.target : null;
    const link = target?.closest('a[href]');
    if (!link) return;
    const href = new URL(link.href, location.href);
    const platform = href.hostname === 'open.spotify.com' ? 'spotify' :
      ['youtu.be','www.youtube.com','youtube.com'].includes(href.hostname) ? 'youtube' :
      href.hostname === 'distrokid.com' ? 'distrokid' : '';
    if (platform) send('click_music_platform', {platform, link_url:href.origin+href.pathname, ...(trackMatch?{track_slug:trackMatch[1]}:{})});
    else if (/\/albums\/[a-z0-9-]+\/?$/.test(href.pathname) && href.origin===location.origin) send('click_music_album');
  });
})();
