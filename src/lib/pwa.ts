/** Registers the service worker so the site can be installed and opened offline (PWA). */
export function initPlatform(): void {
  if ('serviceWorker' in navigator && import.meta.env.PROD && location.protocol === 'https:') {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => undefined);
    });
  }
}
