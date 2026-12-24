'use client';
/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useState, useTransition } from 'react';
import {
  Upload,
  Trash2,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  Image as ImageIcon,
  Video as VideoIcon,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import {
  getAdminGalleryItems,
  createGalleryItem,
  deleteGalleryItem,
  updateGalleryItemOrder,
  replaceGalleryItemMedia,
  GalleryMediaItem,
} from '@/lib/actions/gallery';

export default function AdminGalleryPage() {
  const [items, setItems] = useState<GalleryMediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const showNotice = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 5000);
  };

  const loadItems = async () => {
    setLoading(true);
    const data = await getAdminGalleryItems();
    setItems(data);
    setLoading(false);
  };

  useEffect(() => {
    loadItems();
  }, []);

  const handleMultiUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0 || uploading) return;

    setUploading(true);
    let successCount = 0;
    let failCount = 0;
    let lastError = '';
    let nextOrder = items.length > 0 ? Math.max(...items.map((i) => i.display_order)) + 1 : 0;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setUploadProgress(`Uploading ${i + 1} of ${files.length}: ${file.name}`);
      try {
        const isVideo = file.type.startsWith('video/');
        const ext = file.name.split('.').pop() || (isVideo ? 'mp4' : 'jpg');
        const storagePath = `cms/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const mimeType = file.type === 'video/quicktime' ? 'video/mp4' : file.type;

        const { error: storageErr } = await supabase.storage
          .from('portfolio-private')
          .upload(storagePath, file, { contentType: mimeType, upsert: false });

        if (storageErr) {
          failCount++;
          lastError = `Storage upload failed: ${storageErr.message}`;
          continue;
        }

        const res = await fetch('/api/admin/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            original_filename: file.name,
            bucket_id: 'portfolio-private',
            storage_path: storagePath,
            mime_type: mimeType,
            file_type: isVideo ? 'video' : 'image',
            file_size_bytes: file.size,
          }),
        });
        const rawText = await res.text();
        let json: any = {};
        try {
          json = JSON.parse(rawText);
        } catch {
          json = { success: false, error: rawText || 'Upload failed.' };
        }

        if (json.success && json.id) {
          const itemType: 'image' | 'video' = json.type === 'video' ? 'video' : 'image';
          const created = await createGalleryItem({
            itemType,
            mediaId: json.id,
            title: file.name.replace(/\.[^/.]+$/, ''),
            altText: `Anubhuti Agnihotri — ${file.name.replace(/\.[^/.]+$/, '')}`,
            displayOrder: nextOrder++,
          });
          if (created.success) successCount++;
          else {
            failCount++;
            lastError = created.error || 'Failed to save gallery item.';
          }
        } else {
          failCount++;
          lastError = json.error || 'Upload failed.';
        }
      } catch (err: any) {
        failCount++;
        lastError = err?.message || 'Network error during upload.';
      }
    }

    e.target.value = '';
    setUploading(false);
    setUploadProgress('');

    if (successCount > 0 && failCount === 0) {
      showNotice('success', `Successfully uploaded ${successCount} media item${successCount > 1 ? 's' : ''}.`);
    } else if (successCount > 0 && failCount > 0) {
      showNotice('error', `Uploaded ${successCount} item(s), but ${failCount} failed.`);
    } else {
      showNotice('error', lastError || 'Failed to upload selected media.');
    }

    await loadItems();
  };

  const handleReplace = async (id: string, file: File) => {
    if (uploading) return;
    setUploading(true);
    setUploadProgress(`Replacing media with ${file.name}...`);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const json = await res.json();
      if (json.success && json.id) {
        const itemType: 'image' | 'video' = json.type === 'video' ? 'video' : 'image';
        const updated = await replaceGalleryItemMedia(id, json.id, itemType);
        if (updated.success) {
          showNotice('success', 'Media replaced successfully.');
          await loadItems();
        } else {
          showNotice('error', updated.error || 'Failed to replace media.');
        }
      } else {
        showNotice('error', json.error || 'Upload failed.');
      }
    } catch {
      showNotice('error', 'Network error while replacing media.');
    }
    setUploading(false);
    setUploadProgress('');
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      const res = await deleteGalleryItem(id);
      if (res.success) {
        setItems((prev) => prev.filter((item) => item.id !== id));
        showNotice('success', 'Media removed from gallery.');
      } else {
        showNotice('error', res.error || 'Failed to delete media.');
      }
    });
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;

    const reordered = [...items];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);

    const withOrder = reordered.map((item, idx) => ({ ...item, display_order: idx }));
    setItems(withOrder);

    startTransition(async () => {
      const res = await updateGalleryItemOrder(
        withOrder.map((item) => ({ id: item.id, display_order: item.display_order }))
      );
      if (!res.success) {
        showNotice('error', res.error || 'Failed to save order.');
        await loadItems();
      }
    });
  };

  const imageCount = items.filter((i) => i.item_type === 'image').length;
  const videoCount = items.filter((i) => i.item_type === 'video').length;

  return (
    <div className="space-y-8">
      {/* Header & Multi-Upload */}
      <div className="bg-warm-black border border-gold/15 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-cormorant text-2xl font-bold text-ivory">Gallery Management</h2>
          <p className="text-xs text-muted mt-1">
            Upload unlimited photographs (JPG, PNG, WEBP) and videos (MP4, WEBM). Public gallery arranges items in a{' '}
            <span className="text-gold">2 Images → 1 Video</span> repeating sequence.
          </p>
          <p className="text-[11px] text-muted/80 mt-2">
            Total: <span className="text-ivory font-medium">{items.length}</span> ({imageCount} images, {videoCount} videos)
          </p>
        </div>

        <label
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs uppercase tracking-wider font-semibold transition-colors cursor-pointer ${
            uploading
              ? 'bg-gold/50 text-onyx cursor-not-allowed'
              : 'bg-gold text-onyx hover:bg-gold-light'
          }`}
        >
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          <span>{uploading ? 'Uploading...' : 'Upload Images / Videos'}</span>
          <input
            type="file"
            multiple
            accept="image/jpeg,image/jpg,image/png,image/webp,video/mp4,video/webm"
            disabled={uploading}
            onChange={handleMultiUpload}
            className="hidden"
          />
        </label>
      </div>

      {/* Upload Progress / Notice */}
      {uploadProgress && (
        <div className="bg-onyx border border-gold/30 rounded-lg px-4 py-3 text-xs text-gold flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          <span>{uploadProgress}</span>
        </div>
      )}

      {notice && (
        <div
          className={`rounded-lg px-4 py-3 text-xs flex items-center gap-2 border ${
            notice.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-red-500/10 border-red-500/30 text-red-300'
          }`}
        >
          {notice.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {/* Gallery Items Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-64 bg-warm-black border border-gold/10 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-warm-black border border-gold/15 rounded-xl p-12 text-center">
          <p className="font-cormorant text-xl text-ivory">No gallery media uploaded yet</p>
          <p className="text-xs text-muted mt-2">
            Use the &ldquo;Upload Images / Videos&rdquo; button above to add photographs and videos to the public Gallery.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="bg-warm-black border border-gold/15 rounded-xl overflow-hidden flex flex-col justify-between"
            >
              <div className="relative aspect-video bg-onyx overflow-hidden">
                {item.item_type === 'video' ? (
                  <video
                    src={item.media_url}
                    poster={item.thumbnail_url || undefined}
                    controls
                    preload="metadata"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <img
                    src={item.media_url}
                    alt={item.alt_text || 'Gallery item'}
                    className="w-full h-full object-contain"
                  />
                )}
                <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-onyx/85 border border-gold/30 text-[10px] uppercase tracking-wider text-gold flex items-center gap-1">
                  {item.item_type === 'video' ? (
                    <VideoIcon className="w-3 h-3" />
                  ) : (
                    <ImageIcon className="w-3 h-3" />
                  )}
                  {item.item_type}
                </span>
              </div>

              <div className="p-4 flex items-center justify-between gap-2 border-t border-gold/10">
                <span className="text-xs text-ivory truncate" title={item.title || ''}>
                  #{idx + 1} {item.title || 'Untitled'}
                </span>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleMove(idx, -1)}
                    disabled={idx === 0 || isPending}
                    title="Move up"
                    className="p-1.5 rounded bg-onyx border border-gold/15 text-muted hover:text-gold disabled:opacity-30"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(idx, 1)}
                    disabled={idx === items.length - 1 || isPending}
                    title="Move down"
                    className="p-1.5 rounded bg-onyx border border-gold/15 text-muted hover:text-gold disabled:opacity-30"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <label
                    title="Replace media"
                    className="p-1.5 rounded bg-onyx border border-gold/15 text-muted hover:text-gold cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <input
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/webp,video/mp4,video/webm"
                      disabled={uploading}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleReplace(item.id, f);
                        e.target.value = '';
                      }}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    disabled={isPending}
                    title="Delete media"
                    className="p-1.5 rounded bg-onyx border border-red-500/20 text-red-400 hover:bg-red-500/10 disabled:opacity-30"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
