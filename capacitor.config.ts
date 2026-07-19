import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.smartdocs.app',
  appName: 'Smart Docs',
  webDir: 'dist',
  server: {
    url: 'https://mysmartdocs.vercel.app',
    cleartext: true
  }
};

export default config;
