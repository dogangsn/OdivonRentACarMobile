import { FirebaseError } from 'firebase/app';

import { ApiError } from '@/api/client';

import { LoginBlockedError } from './session-store';

const FIREBASE_MESSAGES: Record<string, string> = {
  'auth/invalid-credential': 'E-posta veya şifre hatalı.',
  'auth/wrong-password': 'E-posta veya şifre hatalı.',
  'auth/user-not-found': 'E-posta veya şifre hatalı.',
  'auth/invalid-email': 'Geçerli bir e-posta adresi gir.',
  'auth/too-many-requests': 'Çok fazla deneme yapıldı. Biraz sonra tekrar dene.',
  'auth/network-request-failed': 'İnternet bağlantısı yok gibi görünüyor.',
  'auth/user-disabled': 'Bu hesap devre dışı bırakılmış.',
};

export function describeError(error: unknown): string {
  if (error instanceof LoginBlockedError) return error.message;
  if (error instanceof ApiError) {
    if (error.status === 401) return 'Oturumun sona erdi. Tekrar giriş yap.';
    if (error.status === 402) return 'Aboneliğinin süresi doldu. Yenilemek için web paneldeki Abonelik sayfasını kullan.';
    if (error.status === 403) return error.code === 'EMAIL_NOT_VERIFIED' ? 'E-posta adresin henüz doğrulanmadı.' : 'Bu işlem için yetkin yok.';
    return error.message;
  }
  if (error instanceof FirebaseError) return FIREBASE_MESSAGES[error.code] ?? 'Giriş yapılamadı. Tekrar dene.';
  return 'Beklenmeyen bir hata oluştu.';
}
