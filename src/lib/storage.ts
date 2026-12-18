import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
  listAll,
  getMetadata,
  StorageReference,
} from 'firebase/storage';
import { storage, auth } from '../firebase';

export const MAX_IMAGE_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/svg+xml',
];

export type StorageFolder = 'product_images' | 'collection_images' | 'media_library';

export interface UploadedImageResult {
  url: string;
  path: string;
  name: string;
  size: number;
  contentType: string;
}

export interface StorageMediaAsset {
  id: string;
  name: string;
  fullPath: string;
  folder: StorageFolder | 'other';
  sizeBytes: number;
  sizeLabel: string;
  mimeType: string;
  url: string;
  updatedAt: string;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function sanitizeStorageFileName(filename: string): string {
  const parts = filename.split('.');
  const ext = parts.length > 1 ? `.${parts.pop()!.toLowerCase().replace(/[^a-z0-9]/g, '')}` : '';
  const base = parts
    .join('.')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 80);

  return `${base || 'image'}${ext || '.png'}`;
}

export function validateImageFile(file: File): string | null {
  if (!file) return 'No file selected.';
  const isImageType =
    file.type.startsWith('image/') &&
    (ALLOWED_IMAGE_MIME_TYPES.includes(file.type) || file.type.startsWith('image/'));
  if (!isImageType) {
    return `"${file.name}" is not a supported image format (PNG, JPG, WEBP, GIF, AVIF).`;
  }
  if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
    return `"${file.name}" exceeds the 10 MB upload limit (${formatBytes(file.size)}).`;
  }
  return null;
}

export function isFirebaseStorageUrl(url: string): boolean {
  if (!url) return false;
  return (
    url.startsWith('gs://') ||
    url.includes('firebasestorage.googleapis.com') ||
    url.includes('firebasestorage.app')
  );
}

export function isStoragePermissionOrCorsError(error: unknown): boolean {
  const err = error as { code?: string; message?: string };
  const code = err?.code || '';
  const msg = (err?.message || '').toLowerCase();
  return (
    code === 'storage/unauthorized' ||
    code === 'storage/unauthenticated' ||
    code === 'storage/unknown' ||
    code === 'storage/retry-limit-exceeded' ||
    msg.includes('permission') ||
    msg.includes('unauthorized') ||
    msg.includes('cors') ||
    msg.includes('preflight')
  );
}

export function uploadImageToStorage(
  file: File,
  folder: StorageFolder,
  options?: {
    subFolder?: string;
    onProgress?: (percent: number) => void;
  }
): Promise<UploadedImageResult> {
  const validationError = validateImageFile(file);
  if (validationError) {
    return Promise.reject(new Error(validationError));
  }

  const safeSubFolder = options?.subFolder
    ? options.subFolder.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64)
    : '';
  const cleanName = sanitizeStorageFileName(file.name);
  const objectName = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}_${cleanName}`;
  const fullPath = safeSubFolder ? `${folder}/${safeSubFolder}/${objectName}` : `${folder}/${objectName}`;

  const storageRef = ref(storage, fullPath);
  const uploadTask = uploadBytesResumable(storageRef, file, {
    contentType: file.type || 'image/png',
    cacheControl: 'public,max-age=31536000',
    customMetadata: {
      originalName: file.name.slice(0, 120),
      uploadedBy: auth.currentUser?.email || 'admin',
    },
  });

  return new Promise((resolve, reject) => {
    uploadTask.on(
      'state_changed',
      (snapshot) => {
        if (snapshot.totalBytes > 0) {
          const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
          options?.onProgress?.(pct);
        }
      },
      (error) => {
        reject(error);
      },
      async () => {
        try {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          options?.onProgress?.(100);
          resolve({
            url,
            path: fullPath,
            name: cleanName,
            size: file.size,
            contentType: file.type || 'image/png',
          });
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}

export async function deleteStorageFileByUrl(urlOrPath: string): Promise<void> {
  if (!urlOrPath) return;
  try {
    const fileRef = ref(storage, urlOrPath);
    await deleteObject(fileRef);
  } catch (err: any) {
    if (err?.code === 'storage/object-not-found') {
      return;
    }
    throw err;
  }
}

async function collectRefsRecursively(prefixRef: StorageReference, depth = 0): Promise<StorageReference[]> {
  const result = await listAll(prefixRef);
  const refs = [...result.items];
  if (depth < 2 && result.prefixes.length > 0) {
    const nested = await Promise.all(
      result.prefixes.map((sub) => collectRefsRecursively(sub, depth + 1))
    );
    nested.forEach((list) => refs.push(...list));
  }
  return refs;
}

export async function listStorageImages(
  folders: StorageFolder[] = ['product_images', 'collection_images', 'media_library']
): Promise<StorageMediaAsset[]> {
  const allRefs: { ref: StorageReference; folder: StorageFolder }[] = [];

  await Promise.all(
    folders.map(async (folder) => {
      try {
        const refs = await collectRefsRecursively(ref(storage, folder));
        refs.forEach((itemRef) => allRefs.push({ ref: itemRef, folder }));
      } catch (err: any) {
        if (err?.code === 'storage/object-not-found') return;
        throw err;
      }
    })
  );

  const assets = await Promise.all(
    allRefs.map(async ({ ref: itemRef, folder }) => {
      const [url, meta] = await Promise.all([
        getDownloadURL(itemRef),
        getMetadata(itemRef).catch(() => null),
      ]);
      const sizeBytes = meta?.size || 0;
      const mimeType = meta?.contentType || 'image/jpeg';
      const updatedAt = meta?.updated || meta?.timeCreated || new Date().toISOString();

      return {
        id: itemRef.fullPath,
        name: meta?.customMetadata?.originalName || itemRef.name,
        fullPath: itemRef.fullPath,
        folder,
        sizeBytes,
        sizeLabel: formatBytes(sizeBytes),
        mimeType,
        url,
        updatedAt,
      } satisfies StorageMediaAsset;
    })
  );

  return assets.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}
