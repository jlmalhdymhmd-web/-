import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.jamal.jeddahrun3d',
  appName: 'JEDDAH RUN 3D',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#04140e',
    allowMixedContent: false,
  },
};

export default config;
