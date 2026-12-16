import { Capacitor } from '@capacitor/core';

export const isNative = Capacitor.isNativePlatform();

/** Wires up the Android/iOS shell: splash, back button, external links. Web gets a service worker instead. */
export async function initPlatform(): Promise<void> {
  if (!isNative) {
    if ('serviceWorker' in navigator && import.meta.env.PROD && location.protocol === 'https:') {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => undefined);
      });
    }
    return;
  }

  document.documentElement.classList.add('native');
  const [{ SplashScreen }, { App }, { Browser }] = await Promise.all([
    import('@capacitor/splash-screen'),
    import('@capacitor/app'),
    import('@capacitor/browser'),
  ]);

  // open every external link (photo credits, OpenStreetMap…) in an in-app browser tab
  document.addEventListener(
    'click',
    (e) => {
      const a = (e.target as HTMLElement | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a) return;
      const url = new URL(a.href, location.href);
      if (/^https?:$/.test(url.protocol) && url.host !== location.host) {
        e.preventDefault();
        Browser.open({ url: url.href }).catch(() => undefined);
      }
    },
    true,
  );

  // hardware back: close overlays first, then go back, then leave the app from home
  App.addListener('backButton', () => {
    const overlay = document.querySelector('[role="dialog"][aria-modal="true"]');
    if (overlay) {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      return;
    }
    const atHome = location.hash === '' || location.hash === '#/' || location.hash === '#';
    if (atHome) App.exitApp();
    else window.history.back();
  });

  setTimeout(() => SplashScreen.hide().catch(() => undefined), 300);
}
