import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Image as ImageIcon,
  Search,
  Upload,
  Copy,
  Check,
  Trash2,
  X,
  File as FileIcon,
  RefreshCw,
  ShieldAlert,
  Loader2,
  ExternalLink,
  CloudUpload,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { showToast } from '../../lib/toast';
import {
  listStorageImages,
  uploadImageToStorage,
  deleteStorageFileByUrl,
  isStoragePermissionOrCorsError,
  StorageMediaAsset,
  StorageFolder,
} from '../../lib/storage';
import { SITE_MEDIA_CATALOG } from '../../lib/siteMediaCatalog';
import { useSiteMedia } from '../../context/SiteMediaContext';

type FolderFilter = 'all' | StorageFolder;

export default function AdminMediaLibrary() {
  const [searchQuery, setSearchQuery] = useState('');
  const [folderFilter, setFolderFilter] = useState<FolderFilter>('all');
  const [selectedAsset, setSelectedAsset] = useState<StorageMediaAsset | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [mediaList, setMediaList] = useState<StorageMediaAsset[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadingFileName, setUploadingFileName] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    mediaUrls,
    migratedCount,
    totalCount,
    isAssetMigrated,
    saveMigratedMediaUrls,
  } = useSiteMedia();
  const [isMigrating, setIsMigrating] = useState(false);
  const [migrationIndex, setMigrationIndex] = useState(0);
  const [migrationTotal, setMigrationTotal] = useState(0);
  const [migrationCurrentLabel, setMigrationCurrentLabel] = useState('');
  const [showSiteAssetList, setShowSiteAssetList] = useState(false);

  const loadAssets = useCallback(async () => {
    setIsLoading(true);
    setStorageWarning(null);
    try {
      const assets = await listStorageImages([
        'media_library',
        'product_images',
        'collection_images',
      ]);
      setMediaList(assets);
      setSelectedAsset((prev) => (prev ? assets.find((a) => a.id === prev.id) || null : null));
    } catch (err: any) {
      if (isStoragePermissionOrCorsError(err)) {
        setStorageWarning(
          'Firebase Storage blocked listing files. Ensure storage.rules are published in Firebase Console and bucket CORS is configured for gs://essential-solar.firebasestorage.app.'
        );
      } else {
        setStorageWarning(err?.message || 'Unable to load files from Firebase Storage.');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAssets();
  }, [loadAssets]);

  const filteredAssets = mediaList.filter((m) => {
    const matchesFolder = folderFilter === 'all' || m.folder === folderFilter;
    const matchesQuery =
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.fullPath.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFolder && matchesQuery;
  });

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setIsCopied(true);
    showToast('Storage URL copied to clipboard!');
    setTimeout(() => setIsCopied(false), 2000);
  };

  const deleteAsset = async (asset: StorageMediaAsset, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeletingId(asset.id);
    try {
      await deleteStorageFileByUrl(asset.fullPath);
      setMediaList((prev) => prev.filter((m) => m.id !== asset.id));
      if (selectedAsset?.id === asset.id) {
        setSelectedAsset(null);
      }
      showToast('Asset deleted from Firebase Storage.');
    } catch (err: any) {
      if (isStoragePermissionOrCorsError(err)) {
        setStorageWarning(
          'Delete blocked by Firebase Storage rules or CORS. Verify you are signed in with an authorized admin email and storage.rules are deployed.'
        );
      }
      showToast(err?.message || 'Failed to delete asset from Storage.', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const triggerFileSelector = () => {
    fileInputRef.current?.click();
  };

  const uploadFiles = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    setIsUploading(true);
    setStorageWarning(null);
    let successCount = 0;

    try {
      for (const file of fileArray) {
        setUploadingFileName(file.name);
        setUploadProgress(0);
        try {
          const uploaded = await uploadImageToStorage(file, 'media_library', {
            onProgress: (pct) => setUploadProgress(pct),
          });
          const newAsset: StorageMediaAsset = {
            id: uploaded.path,
            name: file.name,
            fullPath: uploaded.path,
            folder: 'media_library',
            sizeBytes: uploaded.size,
            sizeLabel:
              uploaded.size >= 1024 * 1024
                ? `${(uploaded.size / (1024 * 1024)).toFixed(2)} MB`
                : `${Math.max(1, Math.round(uploaded.size / 1024))} KB`,
            mimeType: uploaded.contentType,
            url: uploaded.url,
            updatedAt: new Date().toISOString(),
          };
          setMediaList((prev) => [newAsset, ...prev]);
          setSelectedAsset(newAsset);
          successCount++;
        } catch (err: any) {
          if (isStoragePermissionOrCorsError(err)) {
            setStorageWarning(
              'Upload blocked by Firebase Storage rules or CORS on gs://essential-solar.firebasestorage.app. Publish storage.rules in Firebase Console and configure bucket CORS.'
            );
            showToast('Storage permission or CORS blocked upload.', 'error');
            break;
          } else {
            showToast(err?.message || `Upload failed for ${file.name}`, 'error');
          }
        }
      }

      if (successCount > 0) {
        showToast(
          successCount === 1
            ? 'Uploaded to Firebase Storage!'
            : `Uploaded ${successCount} assets to Firebase Storage!`
        );
      }
    } finally {
      setIsUploading(false);
      setUploadingFileName('');
      setUploadProgress(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleManualUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      uploadFiles(e.target.files);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      uploadFiles(e.dataTransfer.files);
    }
  };

  const handleMigrateSiteAssets = async () => {
    const pending = SITE_MEDIA_CATALOG.filter((entry) => !isAssetMigrated(entry.key));
    if (pending.length === 0) {
      showToast('All 26 site images are already hosted in Firebase Storage.');
      return;
    }

    setIsMigrating(true);
    setStorageWarning(null);
    setMigrationIndex(0);
    setMigrationTotal(pending.length);

    const uploadedMap: Record<string, string> = {};
    let succeeded = 0;

    try {
      for (let i = 0; i < pending.length; i++) {
        const entry = pending[i];
        setMigrationIndex(i + 1);
        setMigrationCurrentLabel(entry.label);

        try {
          const response = await fetch(entry.localSrc);
          if (!response.ok) {
            throw new Error(`Could not read local image ${entry.fileName} (${response.status})`);
          }
          const blob = await response.blob();
          const file = new File([blob], entry.fileName, {
            type: blob.type || entry.mimeType,
          });

          const uploaded = await uploadImageToStorage(file, 'media_library', {
            subFolder: 'site_assets',
          });
          uploadedMap[entry.key] = uploaded.url;
          succeeded++;
        } catch (err: any) {
          if (isStoragePermissionOrCorsError(err)) {
            setStorageWarning(
              'Upload blocked by Firebase Storage rules or CORS on gs://essential-solar.firebasestorage.app. Verify you are signed in as essentialsolarmedia@gmail.com and storage.rules are deployed.'
            );
            showToast('Storage permission or CORS blocked migration.', 'error');
            break;
          }
          showToast(err?.message || `Failed migrating ${entry.label}`, 'error');
        }
      }

      if (Object.keys(uploadedMap).length > 0) {
        await saveMigratedMediaUrls(uploadedMap);
        await loadAssets();
        showToast(
          `Moved ${succeeded} site ${succeeded === 1 ? 'image' : 'images'} to Firebase Storage! Every page now serves them from Firebase.`
        );
      }
    } finally {
      setIsMigrating(false);
      setMigrationCurrentLabel('');
      setMigrationIndex(0);
      setMigrationTotal(0);
    }
  };

  const handleCopyMigratedJson = () => {
    navigator.clipboard.writeText(JSON.stringify(mediaUrls, null, 2));
    showToast('Copied Firebase site media URL mapping to clipboard!');
  };

  const folderTabs: { id: FolderFilter; label: string }[] = [
    { id: 'all', label: `All (${mediaList.length})` },
    {
      id: 'product_images',
      label: `Products (${mediaList.filter((m) => m.folder === 'product_images').length})`,
    },
    {
      id: 'collection_images',
      label: `Collections (${mediaList.filter((m) => m.folder === 'collection_images').length})`,
    },
    {
      id: 'media_library',
      label: `Media Library (${mediaList.filter((m) => m.folder === 'media_library').length})`,
    },
  ];

  return (
    <div className="p-8 max-w-[1400px] mx-auto space-y-6" id="media-library-platform">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-gray-200 pb-5 gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <ImageIcon className="text-[#2563EB]" size={26} />
            Firebase Storage Media Library
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Connected to <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">gs://essential-solar.firebasestorage.app</code>. Upload, browse, copy URLs, and manage live store media.
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Search assets by file name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#f1f5f9] border border-slate-300 rounded-lg py-1.5 pl-9 pr-4 text-xs focus:ring-1 focus:ring-blue-500 text-slate-900 font-medium"
            />
          </div>
          <button
            type="button"
            onClick={loadAssets}
            disabled={isLoading}
            className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {storageWarning && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3 text-xs text-amber-900">
          <ShieldAlert size={18} className="text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">Firebase Storage Configuration Notice</p>
            <p>{storageWarning}</p>
          </div>
        </div>
      )}

      {/* One-Click Site Images -> Firebase Storage Migration Panel */}
      <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              {migratedCount === totalCount ? (
                <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
              ) : (
                <CloudUpload size={18} className="text-blue-600 shrink-0" />
              )}
              <h2 className="text-sm font-bold text-slate-900">
                Site Images Firebase Storage Sync
              </h2>
              <span
                className={cn(
                  'px-2 py-0.5 rounded-full text-[11px] font-bold',
                  migratedCount === totalCount
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                )}
              >
                {migratedCount} / {totalCount} on Firebase
              </span>
            </div>
            <p className="text-xs text-slate-500 max-w-2xl">
              {migratedCount === totalCount
                ? 'All site logos, heroes, service photos, and case-study galleries are now hosted in Firebase Storage under media_library/site_assets and synced live across the site.'
                : `Upload the remaining ${totalCount - migratedCount} local site images into gs://essential-solar.firebasestorage.app/media_library/site_assets and automatically switch all pages to serve them from Firebase.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowSiteAssetList((prev) => !prev)}
              className="px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer"
            >
              <span>{showSiteAssetList ? 'Hide' : 'View'} {totalCount} Assets</span>
              {showSiteAssetList ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>

            {migratedCount > 0 && (
              <button
                type="button"
                onClick={handleCopyMigratedJson}
                className="px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer"
              >
                <Copy size={13} />
                <span>Copy URLs</span>
              </button>
            )}

            {migratedCount < totalCount && (
              <button
                type="button"
                onClick={handleMigrateSiteAssets}
                disabled={isMigrating}
                className="px-4 py-2 bg-[#042408] hover:bg-[#0B3512] text-white rounded-lg text-xs font-bold flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {isMigrating ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>
                      Moving {migrationIndex} of {migrationTotal}...
                    </span>
                  </>
                ) : (
                  <>
                    <CloudUpload size={14} />
                    <span>Move Remaining {totalCount - migratedCount} to Firebase</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {isMigrating && migrationTotal > 0 && (
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between text-[11px] font-medium text-slate-600">
              <span className="truncate">Uploading: {migrationCurrentLabel}</span>
              <span>{Math.round((migrationIndex / migrationTotal) * 100)}%</span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#FC8000] transition-all duration-300"
                style={{ width: `${Math.round((migrationIndex / migrationTotal) * 100)}%` }}
              />
            </div>
          </div>
        )}

        {showSiteAssetList && (
          <div className="border-t border-slate-100 pt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-72 overflow-y-auto pr-1">
            {SITE_MEDIA_CATALOG.map((entry) => {
              const migrated = isAssetMigrated(entry.key);
              const activeSrc = migrated ? mediaUrls[entry.key] : entry.localSrc;
              return (
                <div
                  key={entry.key}
                  className="flex items-center gap-2.5 p-2 rounded-lg border border-slate-200 bg-slate-50/70"
                >
                  <img
                    src={activeSrc}
                    alt={entry.label}
                    className="w-10 h-10 rounded object-cover border border-slate-200 bg-white shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold text-slate-800 truncate">
                      {entry.label}
                    </div>
                    <div className="text-[10px] text-slate-500 truncate">{entry.usedOn}</div>
                  </div>
                  <span
                    className={cn(
                      'text-[10px] font-bold px-2 py-0.5 rounded shrink-0',
                      migrated
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-200/80 text-slate-600'
                    )}
                  >
                    {migrated ? 'Firebase' : 'Local'}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Folder Tabs */}
      <div className="flex flex-wrap gap-2">
        {folderTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFolderFilter(tab.id)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer',
              folderFilter === tab.id
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 text-xs text-left">
        {/* Drag & Drop Upload + Grid */}
        <div className="lg:col-span-3 space-y-6">
          {/* File Upload Box */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
              'border-2 border-dashed rounded-xl p-8 text-center transition-all bg-slate-50 relative overflow-hidden cursor-pointer',
              isDragOver ? 'border-blue-500 bg-blue-50/40' : 'border-slate-300 hover:border-slate-400'
            )}
            onClick={triggerFileSelector}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleManualUpload}
              accept="image/*"
              multiple
              className="hidden"
            />
            {isUploading ? (
              <div className="flex flex-col items-center justify-center space-y-2.5 max-w-sm mx-auto">
                <Loader2 size={28} className="text-blue-600 animate-spin" />
                <p className="font-bold text-slate-800 text-xs truncate max-w-full">
                  Uploading {uploadingFileName || 'image'}... ({uploadProgress}%)
                </p>
                <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 transition-all duration-150"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center space-y-2">
                <Upload size={32} className="text-slate-400 shrink-0" />
                <div>
                  <p className="font-bold text-slate-800 text-xs">
                    Drag and drop images to upload directly to Firebase Storage
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    Or click to browse local files (PNG, JPG, WEBP, AVIF up to 10 MB each)
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Grid list container */}
          {isLoading ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-500 flex flex-col items-center gap-2">
              <Loader2 size={24} className="animate-spin text-blue-600" />
              <span className="font-semibold">Loading assets from Firebase Storage...</span>
            </div>
          ) : filteredAssets.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-xl p-12 text-center text-slate-500 space-y-1">
              <ImageIcon size={28} className="mx-auto text-slate-300" />
              <p className="font-bold text-slate-700">No images in this view yet</p>
              <p className="text-[11px]">Upload images above or from the Product Editor to populate your bucket.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4.5">
              {filteredAssets.map((asset) => (
                <div
                  key={asset.id}
                  onClick={() => setSelectedAsset(asset)}
                  className={cn(
                    'bg-white rounded-xl border overflow-hidden cursor-pointer transition-all hover:shadow-md flex flex-col group relative',
                    selectedAsset?.id === asset.id
                      ? 'ring-2 ring-blue-500 border-transparent shadow-md'
                      : 'border-slate-205'
                  )}
                >
                  <div className="h-36 bg-slate-100 relative overflow-hidden">
                    <img
                      src={asset.url}
                      alt={asset.name}
                      className="w-full h-full object-cover group-hover:scale-102 transition-transform"
                    />
                    <span className="absolute top-2 left-2 bg-black/65 text-white text-[9px] font-mono px-1.5 py-0.5 rounded">
                      {asset.folder.replace('_images', '').replace('_library', '')}
                    </span>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        disabled={deletingId === asset.id}
                        onClick={(e) => deleteAsset(asset, e)}
                        className="p-1.5 bg-white/90 hover:bg-white rounded shadow-sm border border-slate-100 text-red-600 cursor-pointer disabled:opacity-50"
                        title="Delete from Firebase Storage"
                      >
                        {deletingId === asset.id ? (
                          <Loader2 size={13} className="animate-spin" />
                        ) : (
                          <Trash2 size={13} />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="p-3 space-y-1">
                    <p className="font-bold text-slate-900 truncate tracking-tight" title={asset.name}>
                      {asset.name}
                    </p>
                    <p className="text-[10px] font-mono text-slate-500 font-bold flex justify-between">
                      <span>{asset.mimeType.replace('image/', '').toUpperCase()}</span>
                      <span>{asset.sizeLabel}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Selected Asset details Panel */}
        <div className="lg:col-span-1">
          {selectedAsset ? (
            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-sm text-xs font-medium flex flex-col justify-between sticky top-20">
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b pb-2">
                  <span className="font-bold font-mono text-[10px] text-slate-400 uppercase tracking-widest">
                    Storage Object
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedAsset(null)}
                    className="text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Micro preview */}
                <div className="h-40 bg-slate-50 border rounded-lg overflow-hidden relative">
                  <img src={selectedAsset.url} alt={selectedAsset.name} className="w-full h-full object-contain" />
                </div>

                {/* Specifications list */}
                <div className="space-y-2 text-[11px]">
                  <div className="flex justify-between border-b pb-1.5 gap-2">
                    <span className="text-slate-500 font-bold">File Name:</span>
                    <span className="font-bold text-slate-900 block truncate max-w-[150px]" title={selectedAsset.name}>
                      {selectedAsset.name}
                    </span>
                  </div>
                  <div className="flex justify-between border-b pb-1.5 gap-2">
                    <span className="text-slate-500 font-bold">Bucket Path:</span>
                    <span className="font-mono text-[10px] text-slate-700 truncate max-w-[150px]" title={selectedAsset.fullPath}>
                      {selectedAsset.fullPath}
                    </span>
                  </div>
                  <div className="flex justify-between border-b pb-1.5 font-mono">
                    <span className="text-slate-500 font-bold font-sans">File Size:</span>
                    <span className="font-semibold text-slate-900">{selectedAsset.sizeLabel}</span>
                  </div>
                  <div className="flex justify-between border-b pb-1.5">
                    <span className="text-slate-500 font-bold">MIME Type:</span>
                    <span className="font-mono bg-slate-100 text-[10px] px-1.5 py-0.5 rounded font-bold text-slate-700">
                      {selectedAsset.mimeType}
                    </span>
                  </div>
                </div>

                {/* URL copier box */}
                <div className="space-y-1.5">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block font-mono">
                    Firebase Download URL
                  </span>
                  <div className="flex gap-1">
                    <input
                      type="text"
                      readOnly
                      value={selectedAsset.url}
                      className="w-full bg-slate-50 border border-slate-300 px-2 py-1.5 rounded-lg text-slate-600 text-[10px] outline-none font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => handleCopyUrl(selectedAsset.url)}
                      className="bg-black hover:bg-slate-800 text-white p-2 rounded-lg shrink-0 flex items-center justify-center transition-all cursor-pointer"
                      title="Copy URL"
                    >
                      {isCopied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                    </button>
                  </div>
                  <a
                    href={selectedAsset.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-600 hover:underline"
                  >
                    Open full image <ExternalLink size={10} />
                  </a>
                </div>
              </div>

              <div className="pt-3 border-t">
                <button
                  type="button"
                  disabled={deletingId === selectedAsset.id}
                  onClick={(e) => deleteAsset(selectedAsset, e)}
                  className="w-full py-2 border border-red-200 hover:bg-red-50 text-red-600 hover:text-red-700 rounded-lg font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {deletingId === selectedAsset.id ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <Trash2 size={13} />
                  )}
                  Delete from Bucket
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-500 flex flex-col items-center justify-center py-20">
              <FileIcon size={32} className="text-slate-300 mb-2" />
              <p className="font-bold text-slate-800">No asset selected</p>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Click any item in the grid to inspect its Firebase Storage path and download URL.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
