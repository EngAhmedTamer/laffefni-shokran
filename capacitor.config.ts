import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.laffefni.shokran',
  appName: 'لففني شكراً',
  webDir: 'dist',
  backgroundColor: '#123B50',
  plugins: {
    SystemBars: {
      // webview is padded clear of the status and navigation bars
      insetsHandling: 'native',
      style: 'DARK',
    },
    SplashScreen: {
      launchShowDuration: 1500,
      launchAutoHide: true,
      backgroundColor: '#123B50',
      showSpinner: false,
      androidScaleType: 'CENTER_CROP',
    },
  },
};

export default config;
