import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.nour.adhkar',
  appName: 'بصيرتي',
  webDir: 'dist',
  plugins: {
    CapacitorUpdater: {
      appId: 'com.nour.adhkar',
      defaultChannel: 'production',
      // Self-hosted OTA: the update check goes to our Cloudflare Worker (no Capgo cloud account needed).
      autoUpdate: 'atBackground',
      updateUrl: 'https://noor-api.fszazo5.workers.dev/ota/updates',
      statsUrl: '',
      channelUrl: '',
      autoDeleteFailed: true,
      resetWhenUpdate: true,
    },
  },
};

export default config;
