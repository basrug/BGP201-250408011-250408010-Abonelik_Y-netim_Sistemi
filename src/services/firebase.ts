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

interface StoredUserAccount {
  uid: string;
  email: string;
  passwordHash: string;
  displayName: string;
  createdAt: string;
}

type AuthListener = (user: AuthUser | null) => void;
const authListeners: AuthListener[] = [];

export const mapFirebaseErrorToTurkish = (errorCodeOrMessage: string): string => {
  const cleanCode = errorCodeOrMessage.toUpperCase();

  if (cleanCode.includes('EMAIL_EXISTS')) {
    return 'Bu e-posta adresi zaten başka bir hesap tarafından kullanılıyor.';
  }
  if (
    cleanCode.includes('INVALID_LOGIN_CREDENTIALS') ||
    cleanCode.includes('INVALID_PASSWORD') ||
    cleanCode.includes('WRONG_PASSWORD')
  ) {
    return 'Girdiğiniz e-posta veya şifre hatalı. Lütfen kontrol edin.';
  }
  if (cleanCode.includes('EMAIL_NOT_FOUND') || cleanCode.includes('USER_NOT_FOUND')) {
    return 'Bu e-posta adresine kayıtlı bir kullanıcı bulunamadı.';
  }
  if (cleanCode.includes('WEAK_PASSWORD')) {
    return 'Şifreniz çok zayıf. Lütfen en az 6 karakterli bir şifre belirleyin.';
  }
  if (cleanCode.includes('INVALID_EMAIL')) {
    return 'Geçerli bir e-posta formatı giriniz (örn: ad@mail.com).';
  }
  if (cleanCode.includes('USER_DISABLED')) {
    return 'Bu kullanıcı hesabı devre dışı bırakılmış.';
  }
  if (cleanCode.includes('TOO_MANY_ATTEMPTS_TRY_LATER')) {
    return 'Çok fazla başarısız deneme yapıldı. Lütfen daha sonra tekrar deneyin.';
  }
  if (cleanCode.includes('NETWORK') || cleanCode.includes('FAILED TO FETCH')) {
    return 'Ağ bağlantısı kurulamadı. Lütfen internet bağlantınızı kontrol edin.';
  }
  return 'İşlem sırasında bir hata oluştu. Lütfen tekrar deneyin.';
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
    if (!json) {
      return null;
    }
    const user: AuthUser = JSON.parse(json);
    return user;
  } catch {
    return null;
  }
};

const getStoredUsers = async (): Promise<StoredUserAccount[]> => {
  try {
    const json = await AsyncStorage.getItem(USERS_STORAGE_KEY);
    if (!json) {
      return [];
    }
    return JSON.parse(json) as StoredUserAccount[];
  } catch {
    return [];
  }
};

const saveStoredUsers = async (users: StoredUserAccount[]): Promise<void> => {
  await AsyncStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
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

  // Firebase Identity Toolkit REST API çağrısı
  const isRealKey = !FIREBASE_CONFIG.apiKey.includes('DEMO_KEY');
  if (isRealKey) {
    try {
      const url = `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${FIREBASE_CONFIG.apiKey}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: trimmedEmail,
          password: pass,
          returnSecureToken: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const errorMsg = data?.error?.message || 'REGISTRATION_FAILED';
        throw new Error(mapFirebaseErrorToTurkish(errorMsg));
      }
      const authUser: AuthUser = {
        uid: data.localId,
        email: data.email,
        displayName: trimmedName || data.email.split('@')[0],
        idToken: data.idToken,
        createdAt: new Date().toISOString(),
      };
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser));
      notifyAuthListeners(authUser);
      return authUser;
    } catch (err) {
      if (err instanceof Error && !err.message.includes('Ağ')) {
        throw err;
      }
    }
  }

  // Çevrimdışı / Demo Yerel Depolama Fallback
  const existingUsers = await getStoredUsers();
  const alreadyExists = existingUsers.some((u) => u.email === trimmedEmail);
  if (alreadyExists) {
    throw new Error(mapFirebaseErrorToTurkish('EMAIL_EXISTS'));
  }

  const newAccount: StoredUserAccount = {
    uid: `user_${Date.now()}`,
    email: trimmedEmail,
    passwordHash: pass,
    displayName: trimmedName || trimmedEmail.split('@')[0],
    createdAt: new Date().toISOString(),
  };

  await saveStoredUsers([...existingUsers, newAccount]);

  const authUser: AuthUser = {
    uid: newAccount.uid,
    email: newAccount.email,
    displayName: newAccount.displayName,
    createdAt: newAccount.createdAt,
  };

  await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser));
  notifyAuthListeners(authUser);
  return authUser;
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

  // Firebase Identity Toolkit REST API çağrısı
  const isRealKey = !FIREBASE_CONFIG.apiKey.includes('DEMO_KEY');
  if (isRealKey) {
    try {
      const url = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${FIREBASE_CONFIG.apiKey}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: trimmedEmail,
          password: pass,
          returnSecureToken: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const errorMsg = data?.error?.message || 'INVALID_LOGIN_CREDENTIALS';
        throw new Error(mapFirebaseErrorToTurkish(errorMsg));
      }
      const authUser: AuthUser = {
        uid: data.localId,
        email: data.email,
        displayName: data.displayName || data.email.split('@')[0],
        idToken: data.idToken,
        createdAt: new Date().toISOString(),
      };
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser));
      notifyAuthListeners(authUser);
      return authUser;
    } catch (err) {
      if (err instanceof Error && !err.message.includes('Ağ')) {
        throw err;
      }
    }
  }

  // Çevrimdışı / Demo Kullanıcı Kontrolü
  const storedUsers = await getStoredUsers();
  const matchedUser = storedUsers.find((u) => u.email === trimmedEmail);

  if (matchedUser) {
    if (matchedUser.passwordHash !== pass) {
      throw new Error(mapFirebaseErrorToTurkish('INVALID_PASSWORD'));
    }
    const authUser: AuthUser = {
      uid: matchedUser.uid,
      email: matchedUser.email,
      displayName: matchedUser.displayName,
      createdAt: matchedUser.createdAt,
    };
    await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser));
    notifyAuthListeners(authUser);
    return authUser;
  }

  // Varsayılan Demo Kullanıcı Hesabı
  if (trimmedEmail === 'demo@abonelik.com' && pass === '123456') {
    const demoUser: AuthUser = {
      uid: 'demo_user_1',
      email: 'demo@abonelik.com',
      displayName: 'Demo Kullanıcı',
      createdAt: new Date().toISOString(),
    };
    await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(demoUser));
    notifyAuthListeners(demoUser);
    return demoUser;
  }

  throw new Error(mapFirebaseErrorToTurkish('EMAIL_NOT_FOUND'));
};

export const logoutUser = async (): Promise<void> => {
  await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
  notifyAuthListeners(null);
};
