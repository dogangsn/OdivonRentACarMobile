import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * app.json üzerine ortam değerlerini ekler. Varsayılanlar canlı MainAPI'yi gösterir;
 * test için EXPO_PUBLIC_API_BASE_URL ile başka bir API verilebilir.
 */
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...(config as ExpoConfig),
  extra: {
    ...config.extra,
    apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? 'https://mainapi.odivon.com/api/v1',
    firebase: {
      apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? 'AIzaSyAu1u-wKeR9RQBhp6lqUvo64ZbQ5fNDIGg',
      authDomain: 'odivon-main-api-a2095.firebaseapp.com',
      projectId: 'odivon-main-api-a2095',
    },
  },
});
