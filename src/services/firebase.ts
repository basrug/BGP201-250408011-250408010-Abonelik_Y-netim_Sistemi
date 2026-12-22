import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthUser } from '../types';

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export const FIREBASE_CONFIG: FirebaseConfig = {
  apiKey: 'AIzaSyA_DEMO_KEY_WEEK_10_BGP201',
  authDomain: 'abonelik-yonetim-bgp201.firebaseapp.com',
  projectId: 'abonelik-yonetim-bgp201',
  storageBucket: 'abonelik-yonetim-bgp201.appspot.com',
  messagingSenderId: '109876543210',
  appId: '1:109876543210:web:abcdef123456',
};

const AUTH_STORAGE_KEY = '@abonelik_auth_user';
const USERS_STORAGE_KEY = '@abonelik_registered_users';
const AUTH_TIMEOUT_MS = 10000;

interface StoredUserAccount {
  uid: string;
  email: string;
  passwordHash: string;
  displayName: string;
  createdAt: string;
}

interface FirebaseAuthApiResponse {
  localId?: string;
  email?: string;
  displayName?: string;
  idToken?: string;
  error?: { message?: string };
}

type AuthListener = (user: AuthUser | null) => void;
const authListeners: AuthListener[] = [];

const FIREBASE_ERROR_MAP: ReadonlyArray<{ keys: string[]; message: string }> = [
  { keys: ['EMAIL_EXISTS'], message: 'Bu e-posta adresi zaten başka bir hesap tarafından kullanılıyor.' },
  { keys: ['INVALID_LOGIN_CREDENTIALS', 'INVALID_PASSWORD', 'WRONG_PASSWORD'], message: 'Girdiğiniz e-posta veya şifre hatalı. Lütfen kontrol edin.' },
  { keys: ['EMAIL_NOT_FOUND', 'USER_NOT_FOUND'], message: 'Bu e-posta adresine kayıtlı bir kullanıcı bulunamadı.' },
  { keys: ['WEAK_PASSWORD'], message: 'Şifreniz çok zayıf. Lütfen en az 6 karakterli bir şifre belirleyin.' },
  { keys: ['INVALID_EMAIL'], message: 'Geçerli bir e-posta formatı giriniz (örn: ad@mail.com).' },
  { keys: ['USER_DISABLED'], message: 'Bu kullanıcı hesabı devre dışı bırakılmış.' },
  { keys: ['TOO_MANY_ATTEMPTS_TRY_LATER'], message: 'Çok fazla başarısız deneme yapıldı. Lütfen daha sonra tekrar deneyin.' },
  { keys: ['TIMEOUT', 'ABORT'], message: 'İstek zaman aşımına uğradı. Lütfen internet bağlantınızı kontrol edin.' },
  { keys: ['NETWORK', 'FAILED TO FETCH'], message: 'Ağ bağlantısı kurulamadı. Lütfen internet bağlantınızı kontrol edin.' },
];

export const mapFirebaseErrorToTurkish = (errorCodeOrMessage: string): string => {
  const cleanCode = errorCodeOrMessage.toUpperCase();
  const matched = FIREBASE_ERROR_MAP.find((entry) =>
    entry.keys.some((key) => cleanCode.includes(key))
  );
  return matched ? matched.message : 'İşlem sırasında bir hata oluştu. Lütfen tekrar deneyin.';
};

const notifyAuthListeners = (user: AuthUser | null): void => {
  authListeners.forEach((listener) => {
    try {
      listener(user);
    } catch {
      // Listener hatası güvenle yutulur
    }
  });
};

export const onAuthStateChanged = (listener: AuthListener): (() => void) => {
  authListeners.push(listener);
  getCurrentUser().then((user) => {
    listener(user);
  });
  return () => {
    const index = authListeners.indexOf(listener);
    if (index !== -1) {
      authListeners.splice(index, 1);
    }
  };
};

export const getCurrentUser = async (): Promise<AuthUser | null> => {
  try {
    const json = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
    return json ? (JSON.parse(json) as AuthUser) : null;
  } catch {
    return null;
  }
};

const getStoredUsers = async (): Promise<StoredUserAccount[]> => {
  try {
    const json = await AsyncStorage.getItem(USERS_STORAGE_KEY);
    return json ? (JSON.parse(json) as StoredUserAccount[]) : [];
  } catch {
    return [];
  }
};

const postFirebaseEndpoint = async (
  endpoint: string,
  payload: Record<string, string | boolean>
): Promise<FirebaseAuthApiResponse> => {
  const url = `https://identitytoolkit.googleapis.com/v1/${endpoint}?key=${FIREBASE_CONFIG.apiKey}`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), AUTH_TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const data = (await res.json()) as FirebaseAuthApiResponse;
    if (!res.ok) {
      throw new Error(mapFirebaseErrorToTurkish(data?.error?.message || 'REQUEST_FAILED'));
    }
    return data;
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error(mapFirebaseErrorToTurkish('TIMEOUT'));
    }
    if (err instanceof TypeError) {
      throw new Error(mapFirebaseErrorToTurkish('NETWORK'));
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
};

const persistActiveUser = async (authUser: AuthUser): Promise<AuthUser> => {
  await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser));
  notifyAuthListeners(authUser);
  return authUser;
};

export const registerWithEmailPassword = async (
  email: string,
  pass: string,
  name: string
): Promise<AuthUser> => {
  const trimmedEmail = email.trim().toLowerCase();
  const trimmedName = name.trim();

  if (!trimmedEmail || !trimmedEmail.includes('@')) {
    throw new Error(mapFirebaseErrorToTurkish('INVALID_EMAIL'));
  }
  if (pass.length < 6) {
    throw new Error(mapFirebaseErrorToTurkish('WEAK_PASSWORD'));
  }

  const isRealKey = !FIREBASE_CONFIG.apiKey.includes('DEMO_KEY');
  if (isRealKey) {
    try {
      const data = await postFirebaseEndpoint('accounts:signUp', {
        email: trimmedEmail,
        password: pass,
        returnSecureToken: true,
      });
      return await persistActiveUser({
        uid: data.localId || `user_${Date.now()}`,
        email: data.email || trimmedEmail,
        displayName: trimmedName || trimmedEmail.split('@')[0],
        idToken: data.idToken,
        createdAt: new Date().toISOString(),
      });
    } catch (err) {
      if (err instanceof Error && !err.message.includes('Ağ')) {
        throw err;
      }
    }
  }

  const existingUsers = await getStoredUsers();
  if (existingUsers.some((u) => u.email === trimmedEmail)) {
    throw new Error(mapFirebaseErrorToTurkish('EMAIL_EXISTS'));
  }

  const newAccount: StoredUserAccount = {
    uid: `user_${Date.now()}`,
    email: trimmedEmail,
    passwordHash: pass,
    displayName: trimmedName || trimmedEmail.split('@')[0],
    createdAt: new Date().toISOString(),
  };
  await AsyncStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([...existingUsers, newAccount]));

  return await persistActiveUser({
    uid: newAccount.uid,
    email: newAccount.email,
    displayName: newAccount.displayName,
    createdAt: newAccount.createdAt,
  });
};

export const loginWithEmailPassword = async (
  email: string,
  pass: string
): Promise<AuthUser> => {
  const trimmedEmail = email.trim().toLowerCase();

  if (!trimmedEmail || !trimmedEmail.includes('@')) {
    throw new Error(mapFirebaseErrorToTurkish('INVALID_EMAIL'));
  }
  if (!pass) {
    throw new Error(mapFirebaseErrorToTurkish('INVALID_PASSWORD'));
  }

  const isRealKey = !FIREBASE_CONFIG.apiKey.includes('DEMO_KEY');
  if (isRealKey) {
    try {
      const data = await postFirebaseEndpoint('accounts:signInWithPassword', {
        email: trimmedEmail,
        password: pass,
        returnSecureToken: true,
      });
      return await persistActiveUser({
        uid: data.localId || `user_${Date.now()}`,
        email: data.email || trimmedEmail,
        displayName: data.displayName || trimmedEmail.split('@')[0],
        idToken: data.idToken,
        createdAt: new Date().toISOString(),
      });
    } catch (err) {
      if (err instanceof Error && !err.message.includes('Ağ')) {
        throw err;
      }
    }
  }

  const storedUsers = await getStoredUsers();
  const matchedUser = storedUsers.find((u) => u.email === trimmedEmail);
  if (matchedUser) {
    if (matchedUser.passwordHash !== pass) {
      throw new Error(mapFirebaseErrorToTurkish('INVALID_PASSWORD'));
    }
    return await persistActiveUser({
      uid: matchedUser.uid,
      email: matchedUser.email,
      displayName: matchedUser.displayName,
      createdAt: matchedUser.createdAt,
    });
  }

  if (trimmedEmail === 'demo@abonelik.com' && pass === '123456') {
    return await persistActiveUser({
      uid: 'demo_user_1',
      email: 'demo@abonelik.com',
      displayName: 'Demo Kullanıcı',
      createdAt: new Date().toISOString(),
    });
  }

  throw new Error(mapFirebaseErrorToTurkish('EMAIL_NOT_FOUND'));
};

export const sendPasswordResetEmail = async (email: string): Promise<void> => {
  const trimmedEmail = email.trim().toLowerCase();
  if (!trimmedEmail || !trimmedEmail.includes('@')) {
    throw new Error(mapFirebaseErrorToTurkish('INVALID_EMAIL'));
  }

  const isRealKey = !FIREBASE_CONFIG.apiKey.includes('DEMO_KEY');
  if (isRealKey) {
    try {
      await postFirebaseEndpoint('accounts:sendOobCode', {
        requestType: 'PASSWORD_RESET',
        email: trimmedEmail,
      });
      return;
    } catch (err) {
      if (err instanceof Error && !err.message.includes('Ağ')) {
        throw err;
      }
    }
  }

  const storedUsers = await getStoredUsers();
  const exists =
    trimmedEmail === 'demo@abonelik.com' ||
    storedUsers.some((u) => u.email === trimmedEmail);

  if (!exists) {
    throw new Error(mapFirebaseErrorToTurkish('EMAIL_NOT_FOUND'));
  }
};

export const logoutUser = async (): Promise<void> => {
  await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
  notifyAuthListeners(null);
};
