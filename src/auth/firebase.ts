import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { type Auth, getAuth, getReactNativePersistence, initializeAuth } from 'firebase/auth';
import { Platform } from 'react-native';

import { env } from '@/config/env';

const app = getApps().length ? getApp() : initializeApp(env.firebase);

function createAuth(): Auth {
  if (Platform.OS === 'web') return getAuth(app);
  try {
    // Oturum uygulama kapanıp açıldığında da korunur.
    return initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
  } catch {
    // Hızlı yenilemede ikinci kez başlatılırsa mevcut örneği kullan.
    return getAuth(app);
  }
}

export const auth = createAuth();
