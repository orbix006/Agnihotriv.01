'use client';
/* eslint-disable @next/next/no-img-element */

import React, { useState, useEffect, useTransition, useCallback } from 'react';
import {
  Video,
  Calendar,
  Plus,
  Pencil,
  Trash2,
  Upload,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Image as ImageIcon,
} from 'lucide-react';
import {
  getAdminPerformances,
  savePerformance,
  deletePerformance,
  getAdminEvents,
  saveEvent,
  deleteEvent,
  PerformanceItem,
  EventCmsItem,
} from '@/lib/actions/cms';
import { supabase } from '@/lib/supabase/client';

type TabKey = 'performances' | 'events';

export default function PortfolioManagementPage() {
  const [activeTab, setActiveTab] = useState<TabKey>('performances');
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [performances, setPerformances] = useState<PerformanceItem[]>([]);
  const [events, setEvents] = useState<EventCmsItem[]>([]);

  // Performance Modal State
  const [perfModalOpen, setPerfModalOpen] = useState(false);
  const [editingPerfId, setEditingPerfId] = useState<string | undefined>(undefined);
  const [perfHeading, setPerfHeading] = useState('');
  const [perfSubheading, setPerfSubheading] = useState('');
  const [perfDesc, setPerfDesc] = useState('');
  const [perfMediaUrl, setPerfMediaUrl] = useState('');
  const [perfMediaId, setPerfMediaId] = useState<string | null>(null);
  const [perfMediaType, setPerfMediaType] = useState<'video' | 'image'>('video');

  // Event Modal State
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | undefined>(undefined);
  const [eventHeadline, setEventHeadline] = useState('');
  const [eventDesc, setEventDesc] = useState('');
  const [eventBullets, setEventBullets] = useState<string[]>(['']);
  const [eventMediaUrl, setEventMediaUrl] = useState('');
  const [eventMediaType, setEventMediaType] = useState<'image' | 'video'>('image');

  // Delete Confirmation Modal
  const [deleteConfirm, setDeleteConfirm] = useState<{
    title: string;
    onConfirm: () => void;
  } | null>(null);

  const showNotice = (type: 'success' | 'error', message: string) => {
    setNotice({ type, message });
    setTimeout(() => setNotice(null), 4500);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    const [pRes, eRes] = await Promise.all([getAdminPerformances(), getAdminEvents()]);
    if (pRes.success) setPerformances(pRes.data);
    if (eRes.success) setEvents(eRes.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const parseUploadResponse = async (res: Response, step: string) => {
    const rawText = await res.text();
    let json: any = null;
    try {
      json = rawText ? JSON.parse(rawText) : null;
    } catch {
      // Non-JSON response (e.g. 413 Payload Too Large HTML/text from proxy/platform)
    }

    if (!res.ok || !json?.success) {
      const detail =
        json?.error ||
        (rawText ? rawText.slice(0, 200).trim() : res.statusText || 'Unknown error');
      throw new Error(`${step} failed (HTTP ${res.status}): ${detail}`);
    }

    return json;
  };

  const handleFileUpload = async (
    file: File,
    onSuccess: (url: string, type: 'image' | 'video', id: string | null) => void
  ) => {
    setUploading(true);
    try {
      // Step 1: Request signed upload URL (tiny JSON request — bypasses 4.5MB serverless body limit)
      const signRes = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'signed-upload',
          original_filename: file.name,
          mime_type: file.type,
          file_size_bytes: file.size,
        }),
      });
      const signJson = await parseUploadResponse(signRes, 'Preparing upload');

      // Step 2: Upload file directly from browser to Supabase Storage
      const { error: storageError } = await supabase.storage
        .from(signJson.bucketId)
        .uploadToSignedUrl(signJson.storagePath, signJson.token, file, {
          contentType: signJson.uploadContentType,
          upsert: false,
        });

      if (storageError) {
        const status = (storageError as any)?.statusCode || (storageError as any)?.status;
        const statusLabel = status ? ` (HTTP ${status})` : '';
        throw new Error(`Storage upload failed${statusLabel}: ${storageError.message}`);
      }

      // Step 3: Register metadata & receive signed playback URL
      const regRes = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          original_filename: file.name,
          bucket_id: signJson.bucketId,
          storage_path: signJson.storagePath,
          mime_type: signJson.uploadContentType,
          file_type: signJson.fileType,
          file_size_bytes: file.size,
        }),
      });
      const regJson = await parseUploadResponse(regRes, 'Registering media');

      if (!regJson.url) {
        throw new Error('Upload succeeded, but no signed playback URL was returned.');
      }

      onSuccess(regJson.url, regJson.type === 'video' ? 'video' : 'image', regJson.id || null);
      showNotice('success', 'Media uploaded successfully.');
    } catch (err: any) {
      const message =
        err instanceof Error ? err.message : String(err || 'Unknown upload error.');
      console.error('[Portfolio Media Upload Error]', err);
      showNotice('error', message);
    } finally {
      setUploading(false);
    }
  };

  // ─── Performance Handlers ───
  const openAddPerf = () => {
    setEditingPerfId(undefined);
    setPerfHeading('');
    setPerfSubheading('');
    setPerfDesc('');
    setPerfMediaUrl('');
    setPerfMediaId(null);
    setPerfMediaType('video');
    setPerfModalOpen(true);
  };

  const openEditPerf = (item: PerformanceItem) => {
    setEditingPerfId(item.id);
    setPerfHeading(item.heading);
    setPerfSubheading(item.subheading);
    setPerfDesc(item.description);
    setPerfMediaUrl(item.mediaUrl);
    setPerfMediaId(null);
    setPerfMediaType(item.mediaType);
    setPerfModalOpen(true);
  };

  const handleSavePerf = (e: React.FormEvent) => {
    e.preventDefault();
    if (!perfHeading.trim() || !perfDesc.trim()) {
      showNotice('error', 'Heading and Description are required.');
      return;
    }
    startTransition(async () => {
      const res = await savePerformance({
        id: editingPerfId,
        heading: perfHeading,
        subheading: perfSubheading,
        description: perfDesc,
        mediaUrl: perfMediaUrl,
        mediaId: perfMediaId,
        mediaType: perfMediaType,
      });
      if (res.success) {
        setPerfModalOpen(false);
        showNotice('success', editingPerfId ? 'Performance updated.' : 'Performance added.');
        loadData();
      } else {
        showNotice('error', res.error || 'Failed to save performance.');
      }
    });
  };

  // ─── Event Handlers ───
  const openAddEvent = () => {
    setEditingEventId(undefined);
    setEventHeadline('');
    setEventDesc('');
    setEventBullets(['']);
    setEventMediaUrl('');
    setEventMediaType('image');
    setEventModalOpen(true);
  };

  const openEditEvent = (item: EventCmsItem) => {
    setEditingEventId(item.id);
    setEventHeadline(item.headline);
    setEventDesc(item.description);
    setEventBullets(item.bulletPoints.length > 0 ? item.bulletPoints : ['']);
    setEventMediaUrl(item.mediaUrl);
    setEventMediaType(item.mediaType);
    setEventModalOpen(true);
  };

  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventHeadline.trim() || !eventDesc.trim()) {
      showNotice('error', 'Headline and Description are required.');
      return;
    }
    startTransition(async () => {
      const res = await saveEvent({
        id: editingEventId,
        headline: eventHeadline,
        description: eventDesc,
        bulletPoints: eventBullets.filter((b) => b.trim() !== ''),
        mediaUrl: eventMediaUrl,
        mediaType: eventMediaType,
      });
      if (res.success) {
        setEventModalOpen(false);
        showNotice('success', editingEventId ? 'Event updated.' : 'Event added.');
        loadData();
      } else {
        showNotice('error', res.error || 'Failed to save event.');
      }
    });
  };

  const perfVideoCount = performances.filter((p) => p.mediaType === 'video').length;
  const eventVideoCount = events.filter((e) => e.mediaType === 'video').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gold/15 pb-6">
        <div>
          <h1 className="font-cormorant text-3xl text-ivory font-light">Portfolio Management</h1>
          <p className="text-xs text-muted mt-1 font-jost">
            Manage Performances and Events displayed on the public homepage.
          </p>
        </div>

        {activeTab === 'performances' ? (
          <button
            onClick={openAddPerf}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-gold text-onyx font-semibold text-xs rounded-lg hover:bg-gold-light transition-colors self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            Add Performance
          </button>
        ) : (
          <button
            onClick={openAddEvent}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-gold text-onyx font-semibold text-xs rounded-lg hover:bg-gold-light transition-colors self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            Add Event
          </button>
        )}
      </div>

      {/* Notice */}
      {notice && (
        <div
          className={`p-4 rounded-lg border flex items-center gap-3 text-xs font-jost ${
            notice.type === 'success'
              ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
              : 'bg-red-950/40 border-red-500/40 text-red-200'
          }`}
        >
          {notice.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          )}
          <span>{notice.message}</span>
        </div>
      )}

      {/* Two Tabs Only: Performances & Events */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setActiveTab('performances')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-jost border transition-all ${
            activeTab === 'performances'
              ? 'bg-gold text-onyx border-gold font-semibold'
              : 'bg-warm-black text-muted border-gold/15 hover:border-gold/40 hover:text-ivory'
          }`}
        >
          <Video className="w-4 h-4" />
          Performances ({performances.length})
        </button>

        <button
          onClick={() => setActiveTab('events')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-jost border transition-all ${
            activeTab === 'events'
              ? 'bg-gold text-onyx border-gold font-semibold'
              : 'bg-warm-black text-muted border-gold/15 hover:border-gold/40 hover:text-ivory'
          }`}
        >
          <Calendar className="w-4 h-4" />
          Events ({events.length})
        </button>
      </div>

      {loading ? (
        <div className="py-20 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-gold" />
        </div>
      ) : activeTab === 'performances' ? (
        /* PERFORMANCES LIST */
        <div className="space-y-4">
          <p className="text-[11px] text-muted">
            Videos used: <span className="text-gold font-semibold">{perfVideoCount} / 5</span> (maximum 5 videos allowed; images unlimited)
          </p>

          {performances.length === 0 ? (
            <div className="bg-warm-black border border-gold/15 rounded-xl p-12 text-center text-xs text-muted">
              No performances added yet. Click &ldquo;+ Add Performance&rdquo; to publish one.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {performances.map((item) => (
                <div
                  key={item.id}
                  className="bg-warm-black border border-gold/15 rounded-xl overflow-hidden flex flex-col justify-between p-5 space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-gold/10 text-gold border border-gold/25">
                        {item.mediaType === 'video' ? 'Video' : 'Image'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => openEditPerf(item)}
                          className="p-1.5 text-muted hover:text-gold transition-colors"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() =>
                            setDeleteConfirm({
                              title: item.heading,
                              onConfirm: () => {
                                setDeleteConfirm(null);
                                startTransition(async () => {
                                  const res = await deletePerformance(item.id);
                                  if (res.success) {
                                    showNotice('success', 'Performance deleted.');
                                    loadData();
                                  } else {
                                    showNotice('error', res.error || 'Failed to delete.');
                                  }
                                });
                              },
                            })
                          }
                          className="p-1.5 text-muted hover:text-red-400 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <h3 className="font-cormorant text-xl text-ivory">{item.heading}</h3>
                    {item.subheading && (
                      <p className="text-[11px] text-gold/80 font-jost">{item.subheading}</p>
                    )}
                    <p className="text-xs text-muted line-clamp-3 font-jost">{item.description}</p>
                  </div>

                  {item.mediaUrl && (
                    <div className="mt-2 rounded-lg overflow-hidden border border-gold/15 bg-onyx aspect-video">
                      {item.mediaType === 'video' ? (
                        <video src={item.mediaUrl} controls playsInline className="w-full h-full object-cover" />
                      ) : (
                        <img src={item.mediaUrl} alt={item.heading} className="w-full h-full object-cover" />
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* EVENTS LIST */
        <div className="space-y-4">
          <p className="text-[11px] text-muted">
            Videos used: <span className="text-gold font-semibold">{eventVideoCount} / 5</span> (maximum 5 videos allowed; images unlimited)
          </p>

          {events.length === 0 ? (
            <div className="bg-warm-black border border-gold/15 rounded-xl p-12 text-center text-xs text-muted">
              No events added yet. Click &ldquo;+ Add Event&rdquo; to publish one.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {events.map((ev) => (
                <div
                  key={ev.id}
                  className="bg-warm-black border border-gold/15 rounded-xl overflow-hidden flex flex-col justify-between p-5 space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-gold/10 text-gold border border-gold/25">
                        {ev.mediaType === 'video' ? 'Video' : 'Image'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => openEditEvent(ev)}
                          className="p-1.5 text-muted hover:text-gold transition-colors"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() =>
                            setDeleteConfirm({
                              title: ev.headline,
                              onConfirm: () => {
                                setDeleteConfirm(null);
                                startTransition(async () => {
                                  const res = await deleteEvent(ev.id);
                                  if (res.success) {
                                    showNotice('success', 'Event deleted.');
                                    loadData();
                                  } else {
                                    showNotice('error', res.error || 'Failed to delete.');
                                  }
                                });
                              },
                            })
                          }
                          className="p-1.5 text-muted hover:text-red-400 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <h3 className="font-cormorant text-xl text-ivory">{ev.headline}</h3>
                    <p className="text-xs text-muted line-clamp-3 font-jost">{ev.description}</p>

                    {ev.bulletPoints.length > 0 && (
                      <ul className="text-[11px] text-muted/90 list-disc list-inside pt-1 space-y-0.5">
                        {ev.bulletPoints.map((b, i) => (
                          <li key={i} className="truncate">{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {ev.mediaUrl && (
                    <div className="mt-2 rounded-lg overflow-hidden border border-gold/15 bg-onyx aspect-video">
                      {ev.mediaType === 'video' ? (
                        <video src={ev.mediaUrl} controls playsInline className="w-full h-full object-cover" />
                      ) : (
                        <img src={ev.mediaUrl} alt={ev.headline} className="w-full h-full object-cover" />
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ADD / EDIT PERFORMANCE MODAL */}
      {perfModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSavePerf}
            className="bg-warm-black border border-gold/30 rounded-xl max-w-lg w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-gold/15 pb-3">
              <h3 className="font-cormorant text-2xl text-ivory">
                {editingPerfId ? 'Edit Performance' : 'Add Performance'}
              </h3>
              <button type="button" onClick={() => setPerfModalOpen(false)} className="text-muted hover:text-ivory">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-muted mb-1">Heading *</label>
              <input
                type="text"
                required
                value={perfHeading}
                onChange={(e) => setPerfHeading(e.target.value)}
                placeholder="e.g. Grand Classical Recital"
                className="w-full bg-onyx border border-gold/20 rounded-lg px-3.5 py-2.5 text-xs text-ivory focus:outline-none focus:border-gold"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-muted mb-1">Subheading (Optional)</label>
              <input
                type="text"
                value={perfSubheading}
                onChange={(e) => setPerfSubheading(e.target.value)}
                placeholder="e.g. Manekshaw Centre, New Delhi"
                className="w-full bg-onyx border border-gold/20 rounded-lg px-3.5 py-2.5 text-xs text-ivory focus:outline-none focus:border-gold"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-muted mb-1">Description *</label>
              <textarea
                rows={3}
                required
                value={perfDesc}
                onChange={(e) => setPerfDesc(e.target.value)}
                placeholder="Describe the performance..."
                className="w-full bg-onyx border border-gold/20 rounded-lg px-3.5 py-2.5 text-xs text-ivory focus:outline-none focus:border-gold"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] uppercase tracking-wider text-muted">
                Upload Video or Image from Device (Max 5 videos)
              </label>
              <label className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-onyx border border-dashed border-gold/35 hover:border-gold text-xs text-gold rounded-lg cursor-pointer transition-colors">
                <Upload className="w-4 h-4" />
                {uploading ? 'Uploading...' : perfMediaUrl ? 'Replace Media from Device' : 'Upload from Device'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime,.mov"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      handleFileUpload(f, (url, type, id) => {
                        setPerfMediaUrl(url);
                        setPerfMediaType(type);
                        setPerfMediaId(id);
                      });
                    }
                  }}
                />
              </label>
              {perfMediaUrl && (
                <div className="rounded-lg overflow-hidden border border-gold/20 bg-onyx aspect-video">
                  {perfMediaType === 'video' ? (
                    <video src={perfMediaUrl} controls playsInline className="w-full h-full object-cover" />
                  ) : (
                    <img src={perfMediaUrl} alt="Preview" className="w-full h-full object-cover" />
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-gold/10">
              <button
                type="button"
                onClick={() => setPerfModalOpen(false)}
                className="px-4 py-2 text-xs text-muted hover:text-ivory border border-gold/15 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isPending || uploading}
                className="px-5 py-2 text-xs bg-gold text-onyx font-semibold rounded-lg hover:bg-gold-light disabled:opacity-50"
              >
                {isPending ? 'Saving...' : 'Save & Publish'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ADD / EDIT EVENT MODAL */}
      {eventModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEvent}
            className="bg-warm-black border border-gold/30 rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-gold/15 pb-3">
              <h3 className="font-cormorant text-2xl text-ivory">
                {editingEventId ? 'Edit Event' : 'Add Event'}
              </h3>
              <button type="button" onClick={() => setEventModalOpen(false)} className="text-muted hover:text-ivory">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-muted mb-1">Headline *</label>
              <input
                type="text"
                required
                value={eventHeadline}
                onChange={(e) => setEventHeadline(e.target.value)}
                placeholder="e.g. Corporate Galas & Summits"
                className="w-full bg-onyx border border-gold/20 rounded-lg px-3.5 py-2.5 text-xs text-ivory focus:outline-none focus:border-gold"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-muted mb-1">Description *</label>
              <textarea
                rows={3}
                required
                value={eventDesc}
                onChange={(e) => setEventDesc(e.target.value)}
                placeholder="Describe the event offering..."
                className="w-full bg-onyx border border-gold/20 rounded-lg px-3.5 py-2.5 text-xs text-ivory focus:outline-none focus:border-gold"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-[10px] uppercase tracking-wider text-muted">Bullet Points</label>
                <button
                  type="button"
                  onClick={() => setEventBullets([...eventBullets, ''])}
                  className="text-[11px] text-gold hover:underline"
                >
                  + Add Bullet
                </button>
              </div>
              {eventBullets.map((b, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={b}
                    onChange={(e) => {
                      const copy = [...eventBullets];
                      copy[idx] = e.target.value;
                      setEventBullets(copy);
                    }}
                    placeholder={`Bullet point ${idx + 1}`}
                    className="flex-1 bg-onyx border border-gold/20 rounded-lg px-3 py-2 text-xs text-ivory focus:outline-none focus:border-gold"
                  />
                  {eventBullets.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setEventBullets(eventBullets.filter((_, i) => i !== idx))}
                      className="p-2 text-muted hover:text-red-400"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] uppercase tracking-wider text-muted">
                Upload Image or Video from Device (Max 5 videos)
              </label>
              <label className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-onyx border border-dashed border-gold/35 hover:border-gold text-xs text-gold rounded-lg cursor-pointer transition-colors">
                <ImageIcon className="w-4 h-4" />
                {uploading ? 'Uploading...' : eventMediaUrl ? 'Replace Media from Device' : 'Upload from Device'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime,.mov"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      handleFileUpload(f, (url, type) => {
                        setEventMediaUrl(url);
                        setEventMediaType(type);
                      });
                    }
                  }}
                />
              </label>
              {eventMediaUrl && (
                <div className="rounded-lg overflow-hidden border border-gold/20 bg-onyx aspect-video">
                  {eventMediaType === 'video' ? (
                    <video src={eventMediaUrl} controls playsInline className="w-full h-full object-cover" />
                  ) : (
                    <img src={eventMediaUrl} alt="Preview" className="w-full h-full object-cover" />
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-gold/10">
              <button
                type="button"
                onClick={() => setEventModalOpen(false)}
                className="px-4 py-2 text-xs text-muted hover:text-ivory border border-gold/15 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isPending || uploading}
                className="px-5 py-2 text-xs bg-gold text-onyx font-semibold rounded-lg hover:bg-gold-light disabled:opacity-50"
              >
                {isPending ? 'Saving...' : 'Save & Publish'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-warm-black border border-gold/30 rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-cormorant text-2xl text-ivory">Confirm Deletion</h3>
            <p className="text-xs text-muted font-jost leading-relaxed">
              Are you sure you want to permanently delete <strong>{deleteConfirm.title}</strong>? It will be removed from the public website immediately.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 text-xs text-muted hover:text-ivory border border-gold/15 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={deleteConfirm.onConfirm}
                className="px-4 py-2 text-xs bg-red-600 text-white font-semibold rounded-lg hover:bg-red-500"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
