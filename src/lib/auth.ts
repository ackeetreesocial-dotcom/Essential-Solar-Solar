import { GoogleAuthProvider, signInWithPopup, UserCredential } from 'firebase/auth';
import { auth as firebaseAuth } from '../firebase';

export const auth = firebaseAuth;

let activeGooglePopupPromise: Promise<UserCredential> | null = null;

export function signInWithGooglePopup(): Promise<UserCredential> {
  if (activeGooglePopupPromise) {
    return activeGooglePopupPromise;
  }

  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  const promise = signInWithPopup(auth, provider).finally(() => {
    if (activeGooglePopupPromise === promise) {
      activeGooglePopupPromise = null;
    }
  });

  activeGooglePopupPromise = promise;
  return promise;
}

export function formatFirebaseAuthError(err: any, fallback: string): string {
  const code = err?.code as string | undefined;
  switch (code) {
    case 'auth/operation-not-allowed':
      return 'Email/password sign-in is not enabled yet in Firebase Authentication. Please enable it in Firebase Console or continue with Google.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please sign in instead or reset your password.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password is too weak. Please use at least 8 characters with uppercase, a number, and a symbol.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed before completing. Please try again.';
    case 'auth/popup-blocked':
      return 'Pop-up was blocked by your browser. Please allow pop-ups for this site and try again.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized for Google Sign-In in Firebase Authentication settings.';
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with this email using a different sign-in method. Please sign in with your original method.';
    case 'auth/network-request-failed':
      return 'Network error while connecting to authentication service. Please check your connection and try again.';
    default:
      return err?.message || fallback;
  }
}
