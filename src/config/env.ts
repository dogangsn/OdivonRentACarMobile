/**
 * Ortam ayarları. Değerler `app.config.ts` içindeki `extra` alanından gelir; orada
 * EXPO_PUBLIC_* değişkenleriyle ezilebilir. Firebase web anahtarı gizli değildir
 * (web paneldeki environment.ts ile aynıdır), erişim Firebase kurallarıyla korunur.
 */
import Constants from 'expo-constants';

interface AppExtra {
  apiBaseUrl: string;
  firebase: { apiKey: string; authDomain: string; projectId: string };
}

const extra = Constants.expoConfig?.extra as Partial<AppExtra> | undefined;

export const env: AppExtra = {
  apiBaseUrl: extra?.apiBaseUrl ?? 'https://mainapi.odivon.com/api/v1',
  firebase: extra?.firebase ?? {
    apiKey: 'AIzaSyAu1u-wKeR9RQBhp6lqUvo64ZbQ5fNDIGg',
    authDomain: 'odivon-main-api-a2095.firebaseapp.com',
    projectId: 'odivon-main-api-a2095',
  },
};

export const appVersion = Constants.expoConfig?.version ?? '0.0.0';
