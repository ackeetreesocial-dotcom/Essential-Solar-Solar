import React, { createContext, useContext, useState, useEffect } from 'react';
import { Customer } from '../types';
import { collection, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, cleanUndefined } from '../firebase';
import { useAdminAuth } from './AdminAuthContext';

interface CustomerContextType {
  customers: Customer[];
  updateCustomer: (id: string, updates: Partial<Customer>) => Promise<void>;
  removeCustomer: (id: string) => Promise<void>;
}

const CustomerContext = createContext<CustomerContextType | undefined>(undefined);

export function CustomerProvider({ children }: { children: React.ReactNode }) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const { isAdmin } = useAdminAuth();

  useEffect(() => {
    if (!isAdmin) {
      setCustomers([]);
      return;
    }

    const unsubscribe = onSnapshot(
      collection(db, 'customers'),
      (snapshot) => {
        const list: Customer[] = [];
        snapshot.forEach((d) => {
          list.push({ ...d.data(), id: d.id } as Customer);
        });
        setCustomers(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'customers');
      }
    );

    return () => unsubscribe();
  }, [isAdmin]);

  const updateCustomer = async (id: string, updates: Partial<Customer>) => {
    const path = `customers/${id}`;
    try {
      await updateDoc(doc(db, 'customers', id), cleanUndefined(updates));
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, path);
    }
  };

  const removeCustomer = async (id: string) => {
    const path = `customers/${id}`;
    try {
      await deleteDoc(doc(db, 'customers', id));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, path);
    }
  };

  return (
    <CustomerContext.Provider value={{ customers, updateCustomer, removeCustomer }}>
      {children}
    </CustomerContext.Provider>
  );
}

export const useCustomers = () => {
  const context = useContext(CustomerContext);
  if (!context) {
    throw new Error('useCustomers must be used within a CustomerProvider');
  }
  return context;
};
