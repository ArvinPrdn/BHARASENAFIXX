// Keep the three existing frames; only their contents come from Telegram.
export function initHomeGallery(track, onChange) {
  if (!track) return;
  const placeholders = [...track.children].slice(0, 3).map((node) => node.cloneNode(true));
  let signature = '';
  let loading = false;
  async function refresh() {
    if (loading || document.hidden) return;
    loading = true;
    try {
      const response = await fetch('/api/gallery?home=1', { headers: { Accept: 'application/json' } });
      if (!response.ok) return;
      const payload = await response.json();
      if (!Array.isArray(payload.slots) || payload.slots.length !== 3) return;
      const slots = payload.slots.map((item) => {
        if (!item || typeof item.src !== 'string') return null;
        const url = new URL(item.src, location.origin);
        if (url.origin !== location.origin || url.pathname !== '/api/gallery') return null;
        return item;
      });
      const next = JSON.stringify(slots);
      if (signature === next) return;
      signature = next;
      const scrollLeft = track.scrollLeft;
      const frames = slots.map((item, index) => {
        if (!item) return placeholders[index]?.cloneNode(true);
        const frame = document.createElement('figure');
        frame.className = 'gallery-frame';
        frame.dataset.parallaxDepth = String([-0.03, -0.07, 0.05][index]);
        const mat = document.createElement('div');
        mat.className = 'gallery-mat';
        const image = document.createElement('img');
        image.src = item.src;
        image.alt = item.alt || item.title || 'Dokumentasi BHARASENA';
        image.loading = 'lazy';
        image.decoding = 'async';
        mat.append(image);
        const caption = document.createElement('figcaption');
        caption.textContent = item.title || item.day || 'BHARASENA';
        frame.append(mat, caption);
        return frame;
      }).filter(Boolean);
      track.replaceChildren(...frames);
      track.scrollLeft = scrollLeft;
      onChange();
      dispatchEvent(new Event('resize'));
    } catch { /* Keep the current frames when the network is unavailable. */ }
    finally { loading = false; }
  }
  refresh();
  const interval = setInterval(refresh, 30_000);
  document.addEventListener('visibilitychange', refresh);
  addEventListener('pagehide', () => clearInterval(interval), { once: true });
}
