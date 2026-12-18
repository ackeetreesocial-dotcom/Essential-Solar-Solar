import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot, collection, deleteDoc } from 'firebase/firestore';
import { auth, formatFirebaseAuthError, signInWithGooglePopup } from '../lib/auth';
import { db, handleFirestoreError, OperationType, cleanUndefined } from '../firebase';
import { UserRole } from '../types';

interface AdminAuthContextType {
  user: User | null;
  role: 'super-admin' | 'manager' | null;
  loading: boolean;
  isSigningIn: boolean;
  authError: string | null;
  userRoles: UserRole[];
  addUserRole: (email: string, role: 'super-admin' | 'manager', name?: string) => Promise<void>;
  removeUserRole: (id: string) => Promise<void>;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  clearAuthError: () => void;
  isSuperAdmin: boolean;
  isManager: boolean;
  isAdmin: boolean;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

const SUPER_ADMIN_EMAIL = 'essentialsolarmedia@gmail.com';

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<'super-admin' | 'manager' | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [userRoles, setUserRoles] = useState<UserRole[]>([]);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setRole(null);
        setUserRoles([]);
        setLoading(false);
        return;
      }

      const emailLower = currentUser.email?.toLowerCase() || '';

      if (emailLower === SUPER_ADMIN_EMAIL.toLowerCase()) {
        setRole('super-admin');

        const roleDocRef = doc(db, 'user_roles', emailLower);
        try {
          const snap = await getDoc(roleDocRef);
          if (!snap.exists()) {
            await setDoc(roleDocRef, {
              id: emailLower,
              email: SUPER_ADMIN_EMAIL,
              role: 'super-admin',
              name: currentUser.displayName || 'Super Admin',
              createdAt: new Date().toISOString(),
            });
          }
        } catch (e) {
          console.warn('Bootstrap user role seeding skipped:', e);
        }
        setLoading(false);
        return;
      }

      try {
        const snap = await getDoc(doc(db, 'user_roles', emailLower));
        if (snap.exists()) {
          const data = snap.data() as UserRole;
          setRole(data.role);
        } else {
          setRole(null);
        }
      } catch (err) {
        console.error('Error reading user role from DB:', err);
        setRole(null);
      }
      setLoading(false);
    });

    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!user || !role) {
      setUserRoles([]);
      return;
    }

    const unsubSnapshot = onSnapshot(
      collection(db, 'user_roles'),
      (snapshot) => {
        const list: UserRole[] = [];
        snapshot.forEach((d) => {
          list.push({ ...d.data(), id: d.id } as UserRole);
        });
        setUserRoles(list);
      },
      (error) => {
        console.warn('User does not have access to retrieve team roles list:', error.message);
      }
    );

    return () => unsubSnapshot();
  }, [user, role]);

  const login = async () => {
    setIsSigningIn(true);
    setAuthError(null);

    try {
      await signInWithGooglePopup();
    } catch (error: any) {
      const code = error?.code as string | undefined;
      if (code === 'auth/cancelled-popup-request') {
        return;
      }
      setAuthError(formatFirebaseAuthError(error, 'Google sign-in could not be completed. Please try again.'));
    } finally {
      setIsSigningIn(false);
    }
  };

  const clearAuthError = () => setAuthError(null);

  const logout = async () => {
    try {
      setAuthError(null);
      await signOut(auth);
    } catch (error) {
      console.error('Logout failed', error);
    }
  };

  const addUserRole = async (email: string, targetRole: 'super-admin' | 'manager', name?: string) => {
    if (role !== 'super-admin') {
      throw new Error('Only Super Admins can add or modify member roles.');
    }
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) return;

    const data: UserRole = {
      id: cleanEmail,
      email: cleanEmail,
      role: targetRole,
      name: name || cleanEmail.split('@')[0],
      createdAt: new Date().toISOString(),
    };

    try {
      await setDoc(doc(db, 'user_roles', cleanEmail), cleanUndefined(data));
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, `user_roles/${cleanEmail}`);
    }
  };

  const removeUserRole = async (emailId: string) => {
    if (role !== 'super-admin') {
      throw new Error('Only Super Admins can remove member roles.');
    }
    const cleanId = emailId.trim().toLowerCase();
    if (cleanId === SUPER_ADMIN_EMAIL.toLowerCase()) {
      throw new Error('Cannot delete the root Super Admin bootstrap user.');
    }

    try {
      await deleteDoc(doc(db, 'user_roles', cleanId));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `user_roles/${cleanId}`);
    }
  };

  const isSuperAdmin = role === 'super-admin';
  const isManager = role === 'manager';
  const isAdmin = isSuperAdmin || isManager;

  return (
    <AdminAuthContext.Provider
      value={{
        user,
        role,
        loading,
        isSigningIn,
        authError,
        userRoles,
        addUserRole,
        removeUserRole,
        login,
        logout,
        clearAuthError,
        isSuperAdmin,
        isManager,
        isAdmin,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
};
