export type AuthProviderType = 'password' | 'google';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string | null;
  authProvider: AuthProviderType;
  currency: 'PEN';
  hideBalance: boolean;
  budgetAlertsEnabled: boolean;
}
