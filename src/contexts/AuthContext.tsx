import React, { createContext, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile as firebaseUpdateProfile,
} from 'firebase/auth';
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../services/firebase';
import { ensureUserProfileAndSeed } from '../services/userSeedService';
import { UserProfile } from '../types/auth';
import { mapFirebaseErrorToSpanish } from '../utils/firebaseErrors';

interface AuthContextValue {
  user: UserProfile | null;
  isAuthenticated: boolean;
  initializing: boolean;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (name: string, email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  updateProfile: (patch: Partial<UserProfile>) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setInitializing(false);
        return;
      }

      try {
        const profile = await ensureUserProfileAndSeed(firebaseUser);
        setUser(profile);
      } catch (err) {
        console.warn('Error al cargar perfil en Firestore:', err);
        setUser({
          uid: firebaseUser.uid,
          displayName:
            firebaseUser.displayName ||
            firebaseUser.email?.split('@')[0] ||
            'Usuario',
          email: firebaseUser.email || '',
          photoURL: firebaseUser.photoURL ?? null,
          authProvider: firebaseUser.providerData.some(
            (p) => p.providerId === 'google.com'
          )
            ? 'google'
            : 'password',
          currency: 'PEN',
          hideBalance: false,
          budgetAlertsEnabled: true,
        });
      } finally {
        setInitializing(false);
      }
    });

    return unsubscribe;
  }, []);

  const loginWithEmail = async (email: string, password: string) => {
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const profile = await ensureUserProfileAndSeed(cred.user, 'password');
      setUser(profile);
    } catch (error) {
      throw new Error(mapFirebaseErrorToSpanish(error));
    }
  };

  const registerWithEmail = async (name: string, email: string, password: string) => {
    try {
      const trimmedName = name.trim();
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await firebaseUpdateProfile(cred.user, { displayName: trimmedName });
      const profile = await ensureUserProfileAndSeed(cred.user, 'password');
      setUser({ ...profile, displayName: trimmedName });
    } catch (error) {
      throw new Error(mapFirebaseErrorToSpanish(error));
    }
  };

  const loginWithGoogle = async () => {
    if (Platform.OS !== 'web') {
      throw new Error(
        'El acceso con Google nativo requiere configurar los Client IDs OAuth. Usa Correo y Contraseña en móvil o prueba Google en Expo Web.'
      );
    }

    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const profile = await ensureUserProfileAndSeed(cred.user, 'google');
      setUser(profile);
    } catch (error) {
      throw new Error(mapFirebaseErrorToSpanish(error));
    }
  };

  const requestPasswordReset = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (error) {
      throw new Error(mapFirebaseErrorToSpanish(error));
    }
  };

  const updateProfile = async (patch: Partial<UserProfile>) => {
    if (!user) return;
    setUser((prev) => (prev ? { ...prev, ...patch } : prev));
    try {
      if (patch.displayName && auth.currentUser) {
        await firebaseUpdateProfile(auth.currentUser, {
          displayName: patch.displayName,
        });
      }
      await updateDoc(doc(db, 'users', user.uid), {
        ...patch,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.warn('Error al actualizar perfil en Firestore:', error);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
    } catch (error) {
      throw new Error(mapFirebaseErrorToSpanish(error));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        initializing,
        loginWithEmail,
        registerWithEmail,
        loginWithGoogle,
        requestPasswordReset,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe utilizarse dentro de AuthProvider');
  }
  return ctx;
}
