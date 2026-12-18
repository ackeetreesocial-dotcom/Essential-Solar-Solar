import React, { createContext, useContext, useEffect, useState } from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { STORE_CONTACT, DEFAULT_GCT_RATE } from '../lib/storeConstants';
import { useAdminAuth } from './AdminAuthContext';
import { logActivity } from '../lib/audit';
import { showToast } from '../lib/toast';

export interface StoreInfoConfig {
  name: string;
  salesEmail: string;
  supportPhone: string;
  currency: string;
  address: string;
  timezone: string;
}

export interface StorePaymentsConfig {
  bankTransferEnabled: boolean;
  bankName: string;
  accountNumber: string;
  accountType: string;
  accountName: string;
  wipayEnabled: boolean;
  wipayAccountEmail: string;
  codEnabled: boolean;
}

export interface StoreNotificationsConfig {
  emailOnNewOrder: boolean;
  emailOnLowStock: boolean;
  smsOnShipment: boolean;
  weeklyReport: boolean;
  lowStockThreshold: number;
}

export interface StoreSecurityConfig {
  mfaEnabled: boolean;
  sessionTimeout: string;
  ipWhitelist: string;
  requireStrongPasswords: boolean;
}

export interface StoreMarketsConfig {
  taxPercentage: number;
  allowInternationalSales: boolean;
}

export interface StoreConfig {
  inventoryManagementEnabled: boolean;
  storeInfo: StoreInfoConfig;
  payments: StorePaymentsConfig;
  notifications: StoreNotificationsConfig;
  security: StoreSecurityConfig;
  markets: StoreMarketsConfig;
}

export const DEFAULT_STORE_CONFIG: StoreConfig = {
  inventoryManagementEnabled: true,
  storeInfo: {
    name: STORE_CONTACT.legalName,
    salesEmail: STORE_CONTACT.salesEmail,
    supportPhone: `+1 (${STORE_CONTACT.primaryPhoneDisplay.slice(0, 3)}) ${STORE_CONTACT.primaryPhoneDisplay.slice(4)}`,
    currency: STORE_CONTACT.currency,
    address: STORE_CONTACT.address,
    timezone: STORE_CONTACT.timezone,
  },
  payments: {
    bankTransferEnabled: true,
    bankName: 'National Commercial Bank (NCB)',
    accountNumber: '402118274',
    accountType: 'Savings',
    accountName: 'Essential Solar Systems Jamaica',
    wipayEnabled: true,
    wipayAccountEmail: 'payments@essentialsolar.jm',
    codEnabled: false,
  },
  notifications: {
    emailOnNewOrder: true,
    emailOnLowStock: true,
    smsOnShipment: false,
    weeklyReport: true,
    lowStockThreshold: 5,
  },
  security: {
    mfaEnabled: false,
    sessionTimeout: '60',
    ipWhitelist: '',
    requireStrongPasswords: true,
  },
  markets: {
    taxPercentage: Math.round(DEFAULT_GCT_RATE * 100),
    allowInternationalSales: false,
  },
};

interface StoreSettingsContextType {
  storeConfig: StoreConfig;
  inventoryManagementEnabled: boolean;
  loading: boolean;
  saving: boolean;
  setInventoryManagementEnabled: (enabled: boolean) => Promise<void>;
  saveStoreConfig: (updates: Partial<StoreConfig>, sectionLabel?: string) => Promise<void>;
}

const StoreSettingsContext = createContext<StoreSettingsContextType | undefined>(undefined);

function mergeStoreConfig(raw: Record<string, any> | undefined): StoreConfig {
  if (!raw) return DEFAULT_STORE_CONFIG;
  return {
    inventoryManagementEnabled:
      typeof raw.inventoryManagementEnabled === 'boolean'
        ? raw.inventoryManagementEnabled
        : DEFAULT_STORE_CONFIG.inventoryManagementEnabled,
    storeInfo: { ...DEFAULT_STORE_CONFIG.storeInfo, ...(raw.storeInfo || {}) },
    payments: { ...DEFAULT_STORE_CONFIG.payments, ...(raw.payments || {}) },
    notifications: { ...DEFAULT_STORE_CONFIG.notifications, ...(raw.notifications || {}) },
    security: { ...DEFAULT_STORE_CONFIG.security, ...(raw.security || {}) },
    markets: { ...DEFAULT_STORE_CONFIG.markets, ...(raw.markets || {}) },
  };
}

export function StoreSettingsProvider({ children }: { children: React.ReactNode }) {
  const [storeConfig, setStoreConfig] = useState<StoreConfig>(DEFAULT_STORE_CONFIG);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const { user: adminUser } = useAdminAuth();

  useEffect(() => {
    const configRef = doc(db, 'settings', 'store_config');
    const unsubscribe = onSnapshot(
      configRef,
      (snap) => {
        setStoreConfig(mergeStoreConfig(snap.exists() ? snap.data() : undefined));
        setLoading(false);
      },
      (err) => {
        console.warn('Unable to subscribe to store settings config, using defaults:', err);
        setStoreConfig(DEFAULT_STORE_CONFIG);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const saveStoreConfig = async (updates: Partial<StoreConfig>, sectionLabel?: string) => {
    setSaving(true);
    const configRef = doc(db, 'settings', 'store_config');
    try {
      const nextConfig = mergeStoreConfig({ ...storeConfig, ...updates });
      await setDoc(
        configRef,
        {
          id: 'store_config',
          ...nextConfig,
          updatedAt: new Date().toISOString(),
          updatedBy: adminUser?.email || 'admin',
        },
        { merge: true }
      );
      setStoreConfig(nextConfig);
      if (sectionLabel) {
        await logActivity(`Updated Store Settings (${sectionLabel})`);
      }
      showToast('Store settings saved to database.', 'success');
    } catch (err: any) {
      console.error('Failed to persist store settings:', err);
      showToast('Failed to save store settings.', 'error');
      handleFirestoreError(err, OperationType.UPDATE, 'settings/store_config');
      throw err;
    } finally {
      setSaving(false);
    }
  };

  const setInventoryManagementEnabled = async (enabled: boolean) => {
    setSaving(true);
    const configRef = doc(db, 'settings', 'store_config');
    try {
      await setDoc(
        configRef,
        {
          id: 'store_config',
          inventoryManagementEnabled: enabled,
          updatedAt: new Date().toISOString(),
          updatedBy: adminUser?.email || 'admin',
        },
        { merge: true }
      );
      setStoreConfig((prev) => ({ ...prev, inventoryManagementEnabled: enabled }));
      await logActivity(
        enabled
          ? 'Enabled Inventory Management (Online Checkout & Stock Tracking Active)'
          : 'Disabled Inventory Management (Storefront switched to Enquiry & Quotation Mode)'
      );
      showToast(
        enabled
          ? 'Inventory Management enabled — online stock & checkout restored.'
          : 'Inventory Management disabled — storefront switched to Enquiry & Quotation mode.',
        'success'
      );
    } catch (err: any) {
      console.error('Failed to update inventory management toggle:', err);
      showToast('Failed to update store inventory setting.', 'error');
      handleFirestoreError(err, OperationType.UPDATE, 'settings/store_config');
      throw err;
    } finally {
      setSaving(false);
    }
  };

  return (
    <StoreSettingsContext.Provider
      value={{
        storeConfig,
        inventoryManagementEnabled: storeConfig.inventoryManagementEnabled,
        loading,
        saving,
        setInventoryManagementEnabled,
        saveStoreConfig,
      }}
    >
      {children}
    </StoreSettingsContext.Provider>
  );
}

export function useStoreSettings() {
  const ctx = useContext(StoreSettingsContext);
  if (!ctx) {
    throw new Error('useStoreSettings must be used within a StoreSettingsProvider');
  }
  return ctx;
}
