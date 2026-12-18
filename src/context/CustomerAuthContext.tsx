import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  User,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile as updateAuthProfile,
  signOut,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  sendPasswordResetEmail,
  deleteUser,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { auth, formatFirebaseAuthError, signInWithGooglePopup } from '../lib/auth';
import { db, handleFirestoreError, OperationType, cleanUndefined } from '../firebase';
import { buildCustomerId } from '../lib/storeConstants';
import { showToast } from '../lib/toast';
import { useAdminAuth } from './AdminAuthContext';
import { Customer, SavedAddress } from '../types';

export interface SimulatedEmail {
  id: string;
  type: string;
  to: string;
  subject: string;
  body: string;
  timestamp: string;
}

interface CustomerAuthContextType {
  customerUser: User | null;
  customerProfile: Customer | null;
  loading: boolean;
  failedAttempts: Record<string, number>;
  isLocked: boolean;
  lockTimer: number;
  emails: SimulatedEmail[];
  loginWithEmail: (email: string, pass: string, rememberMe: boolean) => Promise<void>;
  registerWithEmail: (firstName: string, lastName: string, email: string, pass: string) => Promise<void>;
  loginWithGoogle: () => Promise<boolean>;
  sendPasswordReset: (email: string) => Promise<void>;
  logoutCustomer: () => Promise<void>;
  updateProfile: (updates: Partial<Customer>) => Promise<void>;
  addAddress: (address: SavedAddress) => Promise<void>;
  updateAddress: (addressId: string, updates: Partial<SavedAddress>) => Promise<void>;
  deleteAddress: (addressId: string) => Promise<void>;
  deleteCustomerAccount: () => Promise<void>;
  addWishlistItem: (productId: string) => Promise<void>;
  removeWishlistItem: (productId: string) => Promise<void>;
  triggerEmailNotification: (
    type: 'welcome' | 'password_reset' | 'order_confirm' | 'shipping_update' | 'delivery_confirm' | 'review_request',
    toEmail: string,
    data: any
  ) => void;
  clearEmailLogs: () => void;
}

const CustomerAuthContext = createContext<CustomerAuthContextType | undefined>(undefined);

export function CustomerAuthProvider({ children }: { children: React.ReactNode }) {
  // Reuse the single auth session resolved by AdminAuthProvider to avoid colliding listeners.
  const { user: authUser, isAdmin, loading: adminAuthLoading } = useAdminAuth();

  const [customerProfile, setCustomerProfile] = useState<Customer | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [failedAttempts, setFailedAttempts] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('essential_solar_failed_attempts');
    return saved ? JSON.parse(saved) : {};
  });
  const [isLocked, setIsLocked] = useState(false);
  const [lockTimer, setLockTimer] = useState(0);
  const [emails, setEmails] = useState<SimulatedEmail[]>(() => {
    const saved = localStorage.getItem('essential_solar_emails');
    return saved ? JSON.parse(saved) : [];
  });
  const registeringRef = useRef(false);

  useEffect(() => {
    const lockExpiry = localStorage.getItem('essential_solar_lock_expiry');
    if (lockExpiry) {
      const remaining = Math.ceil((parseInt(lockExpiry, 10) - Date.now()) / 1000);
      if (remaining > 0) {
        setIsLocked(true);
        setLockTimer(remaining);
      } else {
        localStorage.removeItem('essential_solar_lock_expiry');
      }
    }
  }, []);

  useEffect(() => {
    if (lockTimer > 0) {
      const interval = setInterval(() => {
        setLockTimer((prev) => {
          if (prev <= 1) {
            setIsLocked(false);
            localStorage.removeItem('essential_solar_lock_expiry');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [lockTimer]);

  const triggerEmailNotification = (
    type: 'welcome' | 'password_reset' | 'order_confirm' | 'shipping_update' | 'delivery_confirm' | 'review_request',
    toEmail: string,
    data: any
  ) => {
    const subjects = {
      welcome: 'Welcome to Essential Solar Jamaica! Your Account Is Ready',
      password_reset: 'Reset Your Essential Solar Customer Password',
      order_confirm: `Order Confirmed ${data?.orderId || ''} - Essential Solar Jamaica`,
      shipping_update: 'Your Essential Solar Order has been Shipped!',
      delivery_confirm: 'Your Essential Solar Order has been Delivered!',
      review_request: 'Review your energy products from Essential Solar Jamaica',
    };

    const bodies = {
      welcome: `Hello ${data?.name || 'Valued Customer'},\n\nWelcome to Essential Solar Jamaica! We are thrilled to guide you on your clean energy journey.\n\nBest Regards,\nThe Essential Solar Support Team`,
      password_reset: `Hello,\n\nA password reset email was requested for ${toEmail}. Follow the link in your email inbox to update your password.`,
      order_confirm: `Hi,\n\nThank you for shopping at Essential Solar Jamaica! Your order ${data?.orderId || ''} has been placed.\n\nTotal: JMD $${data?.total?.toLocaleString() || '0'}`,
      shipping_update: `Great news!\n\nYour Essential Solar Order ${data?.orderId || ''} has been shipped.\n\nTracking Number: ${data?.trackingNumber || 'Pending'}`,
      delivery_confirm: `Delivered!\n\nYour Order ${data?.orderId || ''} has been marked as delivered.`,
      review_request: `Hi ${data?.name || 'Customer'},\n\nWe'd love to hear your feedback about your Essential Solar products.`,
    };

    const newEmail: SimulatedEmail = {
      id: `mail_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type,
      to: toEmail,
      subject: subjects[type] || 'Store Alert',
      body: bodies[type] || '',
      timestamp: new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    };

    setEmails((prev) => {
      const updated = [newEmail, ...prev].slice(0, 30);
      localStorage.setItem('essential_solar_emails', JSON.stringify(updated));
      return updated;
    });

    showToast(`${newEmail.subject} (${toEmail})`, 'info');
  };

  useEffect(() => {
    if (adminAuthLoading) return;

    let cancelled = false;

    const loadProfile = async () => {
      if (!authUser) {
        setCustomerProfile(null);
        setProfileLoading(false);
        return;
      }

      // Skip auto-provisioning while registerWithEmail is writing the user's chosen name.
      if (registeringRef.current) {
        setProfileLoading(false);
        return;
      }

      const email = (authUser.email || '').trim().toLowerCase();
      if (!email) {
        setCustomerProfile(null);
        setProfileLoading(false);
        return;
      }

      const custId = buildCustomerId(email);
      const profileRef = doc(db, 'customers', custId);

      try {
        const snap = await getDoc(profileRef);
        if (cancelled) return;

        if (snap.exists()) {
          setCustomerProfile({ ...snap.data(), id: custId } as Customer);
        } else if (isAdmin) {
          // Admin sign-ins should not auto-create bogus customer records or show customer welcome toasts.
          setCustomerProfile(null);
        } else {
          const rawName = (authUser.displayName || '').trim();
          const nameParts = rawName ? rawName.split(/\s+/) : [];
          const firstName = nameParts[0] || email.split('@')[0] || 'Customer';
          const lastName = nameParts.slice(1).join(' ') || '';
          const defaultProfile: Customer = {
            id: custId,
            name: rawName || `${firstName}${lastName ? ` ${lastName}` : ''}`,
            firstName,
            lastName,
            email,
            phone: authUser.phoneNumber || '',
            location: 'Jamaica',
            orders: 0,
            spent: 0,
            lastOrder: 'None',
            wishlist: [],
            addresses: [],
            savedPayments: [],
            emailPreferences: {
              promotional: true,
              orderUpdates: true,
              reviews: true,
            },
          };

          await setDoc(profileRef, defaultProfile);
          if (!cancelled) {
            setCustomerProfile(defaultProfile);
            triggerEmailNotification('welcome', email, { name: defaultProfile.name });
          }
        }
      } catch (err) {
        console.error('Error managing customer profile loading:', err);
      } finally {
        if (!cancelled) setProfileLoading(false);
      }
    };

    setProfileLoading(true);
    loadProfile();

    return () => {
      cancelled = true;
    };
  }, [authUser, isAdmin, adminAuthLoading]);

  const clearEmailLogs = () => {
    setEmails([]);
    localStorage.removeItem('essential_solar_emails');
  };

  const loginWithEmail = async (email: string, pass: string, rememberMe: boolean) => {
    const cleanEmail = email.trim().toLowerCase();

    if (isLocked) {
      throw new Error(`This terminal is temporarily locked. Please wait ${lockTimer} seconds.`);
    }

    const emailAttempts = failedAttempts[cleanEmail] || 0;
    if (emailAttempts >= 5) {
      const lockExpiry = Date.now() + 5 * 60 * 1000;
      localStorage.setItem('essential_solar_lock_expiry', lockExpiry.toString());
      setIsLocked(true);
      setLockTimer(300);
      throw new Error('Too many failed credentials. Account temporarily locked for 5 minutes.');
    }

    try {
      const mode = rememberMe ? browserLocalPersistence : browserSessionPersistence;
      await setPersistence(auth, mode);
      await signInWithEmailAndPassword(auth, cleanEmail, pass);

      const updatedAttempts = { ...failedAttempts };
      delete updatedAttempts[cleanEmail];
      setFailedAttempts(updatedAttempts);
      localStorage.setItem('essential_solar_failed_attempts', JSON.stringify(updatedAttempts));
    } catch (err: any) {
      const newAttempts = { ...failedAttempts, [cleanEmail]: emailAttempts + 1 };
      setFailedAttempts(newAttempts);
      localStorage.setItem('essential_solar_failed_attempts', JSON.stringify(newAttempts));

      if (emailAttempts + 1 >= 5) {
        const lockExpiry = Date.now() + 5 * 60 * 1000;
        localStorage.setItem('essential_solar_lock_expiry', lockExpiry.toString());
        setIsLocked(true);
        setLockTimer(300);
        throw new Error('Too many failed credentials. Account temporarily locked for 5 minutes.');
      }

      throw new Error(formatFirebaseAuthError(err, 'Invalid email or password.'));
    }
  };

  const registerWithEmail = async (firstName: string, lastName: string, email: string, pass: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanFirst = firstName.trim();
    const cleanLast = lastName.trim();
    const fullName = `${cleanFirst} ${cleanLast}`.trim();

    registeringRef.current = true;
    try {
      const userCred = await createUserWithEmailAndPassword(auth, cleanEmail, pass);
      const user = userCred.user;

      if (fullName) {
        await updateAuthProfile(user, { displayName: fullName }).catch(() => {});
      }

      const custId = buildCustomerId(cleanEmail);
      const profileRef = doc(db, 'customers', custId);
      const existingSnap = await getDoc(profileRef);

      if (existingSnap.exists()) {
        const existingData = existingSnap.data() as Customer;
        const mergedProfile: Customer = {
          ...existingData,
          id: custId,
          name: fullName || existingData.name,
          firstName: cleanFirst || existingData.firstName,
          lastName: cleanLast || existingData.lastName,
          email: cleanEmail,
        };
        await updateDoc(profileRef, {
          name: mergedProfile.name,
          firstName: mergedProfile.firstName,
          lastName: mergedProfile.lastName,
        });
        setCustomerProfile(mergedProfile);
      } else {
        const defaultProfile: Customer = {
          id: custId,
          name: fullName || cleanEmail.split('@')[0],
          firstName: cleanFirst,
          lastName: cleanLast,
          email: cleanEmail,
          phone: '',
          location: 'Jamaica',
          orders: 0,
          spent: 0,
          lastOrder: 'None',
          wishlist: [],
          addresses: [],
          savedPayments: [],
          emailPreferences: {
            promotional: true,
            orderUpdates: true,
            reviews: true,
          },
        };

        await setDoc(profileRef, defaultProfile);
        setCustomerProfile(defaultProfile);
      }

      triggerEmailNotification('welcome', cleanEmail, { name: fullName || cleanEmail });
    } catch (err: any) {
      throw new Error(formatFirebaseAuthError(err, 'Could not complete registration.'));
    } finally {
      registeringRef.current = false;
    }
  };

  const loginWithGoogle = async (): Promise<boolean> => {
    try {
      await signInWithGooglePopup();
      return true;
    } catch (err: any) {
      const code = err?.code as string | undefined;
      if (code === 'auth/cancelled-popup-request' || code === 'auth/popup-closed-by-user') {
        return false;
      }
      throw new Error(formatFirebaseAuthError(err, 'Google sign-in could not be completed.'));
    }
  };

  const sendPasswordReset = async (email: string) => {
    const cleanEmail = email.trim().toLowerCase();
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      triggerEmailNotification('password_reset', cleanEmail, {});
    } catch (err: any) {
      throw new Error(formatFirebaseAuthError(err, 'Unable to send password reset email.'));
    }
  };

  const logoutCustomer = async () => {
    try {
      await signOut(auth);
      setCustomerProfile(null);
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  const updateProfile = async (updates: Partial<Customer>) => {
    if (!customerProfile) return;
    const custId = customerProfile.id;
    const path = `customers/${custId}`;
    const cleanUpdates = cleanUndefined(updates);
    try {
      await updateDoc(doc(db, 'customers', custId), cleanUpdates);
      setCustomerProfile((prev) => (prev ? { ...prev, ...updates } : null));
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, path);
    }
  };

  const addAddress = async (address: SavedAddress) => {
    if (!customerProfile) return;
    const currentList = customerProfile.addresses || [];
    let updated = [...currentList];
    if (address.isDefault) {
      updated = updated.map((addr) => ({ ...addr, isDefault: false }));
    }
    updated.push(address);
    await updateProfile({ addresses: updated });
  };

  const updateAddress = async (addressId: string, updates: Partial<SavedAddress>) => {
    if (!customerProfile) return;
    const currentList = customerProfile.addresses || [];
    let updated = currentList.map((addr) =>
      addr.id === addressId ? { ...addr, ...updates } : addr
    );
    if (updates.isDefault) {
      updated = updated.map((addr) => (addr.id === addressId ? addr : { ...addr, isDefault: false }));
    }
    await updateProfile({ addresses: updated });
  };

  const deleteAddress = async (addressId: string) => {
    if (!customerProfile) return;
    const currentList = customerProfile.addresses || [];
    await updateProfile({ addresses: currentList.filter((addr) => addr.id !== addressId) });
  };

  const addWishlistItem = async (productId: string) => {
    if (!customerProfile) return;
    const current = customerProfile.wishlist || [];
    if (!current.includes(productId)) {
      await updateProfile({ wishlist: [...current, productId] });
    }
  };

  const removeWishlistItem = async (productId: string) => {
    if (!customerProfile) return;
    const current = customerProfile.wishlist || [];
    await updateProfile({ wishlist: current.filter((id) => id !== productId) });
  };

  const deleteCustomerAccount = async () => {
    if (!authUser || !customerProfile) return;
    const custId = customerProfile.id;
    try {
      await deleteDoc(doc(db, 'customers', custId));
      await deleteUser(authUser);
      setCustomerProfile(null);
    } catch {
      // deleteUser requires recent auth; still remove profile data and sign out.
      await deleteDoc(doc(db, 'customers', custId));
      await signOut(auth);
      setCustomerProfile(null);
    }
  };

  return (
    <CustomerAuthContext.Provider
      value={{
        customerUser: authUser,
        customerProfile,
        loading: adminAuthLoading || profileLoading,
        failedAttempts,
        isLocked,
        lockTimer,
        emails,
        loginWithEmail,
        registerWithEmail,
        loginWithGoogle,
        sendPasswordReset,
        logoutCustomer,
        updateProfile,
        addAddress,
        updateAddress,
        deleteAddress,
        deleteCustomerAccount,
        addWishlistItem,
        removeWishlistItem,
        triggerEmailNotification,
        clearEmailLogs,
      }}
    >
      {children}
    </CustomerAuthContext.Provider>
  );
}

export const useCustomerAuth = () => {
  const context = useContext(CustomerAuthContext);
  if (!context) {
    throw new Error('useCustomerAuth must be used within a CustomerAuthProvider');
  }
  return context;
};
