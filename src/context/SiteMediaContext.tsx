import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useAdminAuth } from './AdminAuthContext';
import {
  SITE_MEDIA_CATALOG,
  SITE_MEDIA_BY_KEY,
  SITE_MEDIA_KEY_BY_LOCAL_SRC,
} from '../lib/siteMediaCatalog';
import { isFirebaseStorageUrl } from '../lib/storage';

interface SiteMediaContextType {
  mediaUrls: Record<string, string>;
  loading: boolean;
  migratedCount: number;
  totalCount: number;
  resolveSiteMedia: (keyOrLocalSrc: string) => string;
  isAssetMigrated: (key: string) => boolean;
  saveMigratedMediaUrls: (updates: Record<string, string>) => Promise<void>;
}

const SiteMediaContext = createContext<SiteMediaContextType | undefined>(undefined);

const SITE_MEDIA_DOC_ID = 'site_media';

export function SiteMediaProvider({ children }: { children: React.ReactNode }) {
  const [mediaUrls, setMediaUrls] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const { user: adminUser } = useAdminAuth();

  useEffect(() => {
    const mediaRef = doc(db, 'settings', SITE_MEDIA_DOC_ID);
    const unsubscribe = onSnapshot(
      mediaRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as { assets?: Record<string, string> };
          if (data.assets && typeof data.assets === 'object') {
            setMediaUrls(data.assets);
          } else {
            setMediaUrls({});
          }
        } else {
          setMediaUrls({});
        }
        setLoading(false);
      },
      (err) => {
        console.warn('Unable to subscribe to settings/site_media, using local asset fallbacks:', err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const resolveSiteMedia = useCallback(
    (keyOrLocalSrc: string): string => {
      if (!keyOrLocalSrc) return '';
      if (isFirebaseStorageUrl(keyOrLocalSrc)) return keyOrLocalSrc;

      const mappedKey = SITE_MEDIA_BY_KEY[keyOrLocalSrc]
        ? keyOrLocalSrc
        : SITE_MEDIA_KEY_BY_LOCAL_SRC[keyOrLocalSrc];

      if (mappedKey) {
        const remoteUrl = mediaUrls[mappedKey];
        if (remoteUrl && isFirebaseStorageUrl(remoteUrl)) {
          return remoteUrl;
        }
        return SITE_MEDIA_BY_KEY[mappedKey]?.localSrc || keyOrLocalSrc;
      }

      return keyOrLocalSrc;
    },
    [mediaUrls]
  );

  const isAssetMigrated = useCallback(
    (key: string): boolean => {
      const url = mediaUrls[key];
      return Boolean(url && isFirebaseStorageUrl(url));
    },
    [mediaUrls]
  );

  const saveMigratedMediaUrls = useCallback(
    async (updates: Record<string, string>) => {
      const mediaRef = doc(db, 'settings', SITE_MEDIA_DOC_ID);
      const mergedAssets = { ...mediaUrls, ...updates };
      try {
        await setDoc(
          mediaRef,
          {
            id: SITE_MEDIA_DOC_ID,
            assets: mergedAssets,
            updatedAt: new Date().toISOString(),
            updatedBy: adminUser?.email || 'admin',
          },
          { merge: true }
        );
        setMediaUrls(mergedAssets);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `settings/${SITE_MEDIA_DOC_ID}`);
        throw err;
      }
    },
    [mediaUrls, adminUser]
  );

  const migratedCount = useMemo(
    () =>
      SITE_MEDIA_CATALOG.filter((entry) => {
        const url = mediaUrls[entry.key];
        return Boolean(url && isFirebaseStorageUrl(url));
      }).length,
    [mediaUrls]
  );

  return (
    <SiteMediaContext.Provider
      value={{
        mediaUrls,
        loading,
        migratedCount,
        totalCount: SITE_MEDIA_CATALOG.length,
        resolveSiteMedia,
        isAssetMigrated,
        saveMigratedMediaUrls,
      }}
    >
      {children}
    </SiteMediaContext.Provider>
  );
}

export function useSiteMedia() {
  const ctx = useContext(SiteMediaContext);
  if (!ctx) {
    throw new Error('useSiteMedia must be used within a SiteMediaProvider');
  }
  return ctx;
}
