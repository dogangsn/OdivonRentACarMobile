import { type User, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { create } from 'zustand';

import { api, setTokenProvider } from '@/api/client';
import type { AuthProfile } from '@/api/types';

import { auth } from './firebase';

type Status = 'loading' | 'signedOut' | 'signedIn';

interface SessionState {
  status: Status;
  user: User | null;
  profile: AuthProfile | null;
  /** Seçili şube; null = yetkili olunan tüm şubeler. */
  branchId: string | null;
  setBranch: (branchId: string | null) => void;
  login: (email: string, password: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
}

/** Rent A Car modülü olmayan veya e-postası doğrulanmamış hesaplar panele giremez. */
export class LoginBlockedError extends Error {}

async function loadProfile(): Promise<AuthProfile> {
  const profile = await api.get<AuthProfile>('/identity/me');
  if (profile.emailVerified === false) throw new LoginBlockedError('E-posta adresin henüz doğrulanmadı. Gelen kutundaki bağlantıyı açıp tekrar dene.');
  if (profile.modules?.length && !profile.modules.includes('rentacar')) throw new LoginBlockedError('Bu hesapta Rent A Car modülü tanımlı değil.');
  return profile;
}

setTokenProvider(async () => (auth.currentUser ? auth.currentUser.getIdToken() : null));

export const useSession = create<SessionState>((set) => ({
  status: 'loading',
  user: null,
  profile: null,
  branchId: null,
  setBranch: (branchId) => set({ branchId }),
  async login(email, password) {
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
    await credential.user.getIdToken(true);
    try {
      const profile = await loadProfile();
      set({ status: 'signedIn', user: credential.user, profile });
    } catch (error) {
      await signOut(auth);
      throw error;
    }
  },
  resetPassword: (email) => sendPasswordResetEmail(auth, email.trim()),
  async logout() {
    await signOut(auth);
    set({ status: 'signedOut', user: null, profile: null, branchId: null });
  },
}));

/** Uygulama açılışında kayıtlı Firebase oturumunu geri yükler. */
export function startSessionListener(): () => void {
  return onAuthStateChanged(auth, async (user) => {
    const { status } = useSession.getState();
    if (!user) {
      useSession.setState({ status: 'signedOut', user: null, profile: null });
      return;
    }
    if (status === 'signedIn') return; // login() zaten profili yükledi
    try {
      const profile = await loadProfile();
      useSession.setState({ status: 'signedIn', user, profile });
    } catch {
      await signOut(auth);
      useSession.setState({ status: 'signedOut', user: null, profile: null });
    }
  });
}
