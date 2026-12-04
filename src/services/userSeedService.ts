import { User } from 'firebase/auth';
import { doc, runTransaction, serverTimestamp } from 'firebase/firestore';
import {
  DEFAULT_ACCOUNTS,
  DEFAULT_CATEGORIES,
  DEFAULT_SAVINGS_GOAL,
} from '../constants/defaultSeed';
import { AuthProviderType, UserProfile } from '../types/auth';
import { db } from './firebase';

/**
 * Crea o actualiza el perfil del usuario en /users/{uid} y ejecuta la semilla
 * idempotente de cuentas, categorías y meta de ahorro en el primer ingreso.
 */
export async function ensureUserProfileAndSeed(
  firebaseUser: User,
  providerOverride?: AuthProviderType
): Promise<UserProfile> {
  const userRef = doc(db, 'users', firebaseUser.uid);

  const detectedProvider: AuthProviderType =
    providerOverride ??
    (firebaseUser.providerData.some((p) => p.providerId === 'google.com')
      ? 'google'
      : 'password');

  const fallbackName =
    firebaseUser.displayName?.trim() ||
    firebaseUser.email?.split('@')[0] ||
    'Usuario FINANPER';

  const resultProfile = await runTransaction(db, async (tx) => {
    const userSnap = await tx.get(userRef);

    if (!userSnap.exists() || !userSnap.data()?.initialSeedDone) {
      const existingData = userSnap.exists() ? userSnap.data() : {};

      const profile: UserProfile = {
        uid: firebaseUser.uid,
        displayName: existingData?.displayName || fallbackName,
        email: firebaseUser.email || existingData?.email || '',
        photoURL: firebaseUser.photoURL ?? existingData?.photoURL ?? null,
        authProvider: existingData?.authProvider || detectedProvider,
        currency: 'PEN',
        hideBalance: existingData?.hideBalance ?? false,
        budgetAlertsEnabled: existingData?.budgetAlertsEnabled ?? true,
      };

      tx.set(
        userRef,
        {
          ...profile,
          initialSeedDone: true,
          createdAt: existingData?.createdAt ?? serverTimestamp(),
          updatedAt: serverTimestamp(),
          lastLoginAt: serverTimestamp(),
        },
        { merge: true }
      );

      for (const acc of DEFAULT_ACCOUNTS) {
        const accRef = doc(db, 'users', firebaseUser.uid, 'accounts', acc.id);
        tx.set(accRef, {
          ...acc,
          isArchived: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      for (const cat of DEFAULT_CATEGORIES) {
        const catRef = doc(db, 'users', firebaseUser.uid, 'categories', cat.id);
        tx.set(catRef, {
          ...cat,
          isArchived: false,
          createdAt: serverTimestamp(),
        });
      }

      const goalRef = doc(
        db,
        'users',
        firebaseUser.uid,
        'savingsGoals',
        DEFAULT_SAVINGS_GOAL.id
      );
      tx.set(goalRef, {
        ...DEFAULT_SAVINGS_GOAL,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      return profile;
    }

    const data = userSnap.data();
    tx.update(userRef, {
      lastLoginAt: serverTimestamp(),
      ...(firebaseUser.photoURL && !data.photoURL
        ? { photoURL: firebaseUser.photoURL }
        : {}),
    });

    return {
      uid: firebaseUser.uid,
      displayName: data.displayName || fallbackName,
      email: data.email || firebaseUser.email || '',
      photoURL: data.photoURL ?? firebaseUser.photoURL ?? null,
      authProvider: data.authProvider || detectedProvider,
      currency: 'PEN',
      hideBalance: Boolean(data.hideBalance),
      budgetAlertsEnabled: data.budgetAlertsEnabled ?? true,
    } satisfies UserProfile;
  });

  return resultProfile;
}
