'use server';

import { createServerClient } from '../supabase/server';
import { requireAdmin } from '../rbac';
import { revalidatePath } from 'next/cache';

export type CmsSectionKey = 'performances' | 'events';

export interface PerformanceItem {
  id: string;
  heading: string;
  subheading: string;
  description: string;
  mediaUrl: string;
  mediaType: 'video' | 'image';
  status: 'published' | 'draft';
  displayOrder: number;
}

export interface EventCmsItem {
  id: string;
  headline: string;
  description: string;
  bulletPoints: string[];
  mediaUrl: string;
  mediaType: 'image' | 'video';
  status: 'published' | 'draft';
  displayOrder: number;
}

function slugify(text: string): string {
  return (
    (text || 'item')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') +
    '-' +
    Math.random().toString(36).slice(2, 6)
  );
}

function encodePerfDescription(description: string, subheading: string, mediaUrl: string): string {
  const meta = JSON.stringify({ s: subheading.trim(), m: mediaUrl.trim() });
  return `${description.trim()}\n\n<!--PERF_META:${meta}-->`;
}

function decodePerfDescription(raw: string | null | undefined): {
  description: string;
  subheading: string;
  mediaUrl: string;
} {
  if (!raw) return { description: '', subheading: '', mediaUrl: '' };
  const match = raw.match(/\n*<!--PERF_META:([\s\S]*?)-->\s*$/);
  if (!match) {
    return { description: raw, subheading: '', mediaUrl: '' };
  }
  const description = raw.slice(0, match.index).trim();
  try {
    const parsed = JSON.parse(match[1]);
    return {
      description,
      subheading: typeof parsed.s === 'string' ? parsed.s : '',
      mediaUrl: typeof parsed.m === 'string' ? parsed.m : '',
    };
  } catch {
    return { description, subheading: '', mediaUrl: '' };
  }
}

function mapPortfolioRow(row: any): PerformanceItem {
  const decoded = decodePerfDescription(row.description);
  return {
    id: row.id,
    heading: row.heading || row.title || '',
    subheading: row.subheading || decoded.subheading || '',
    description: decoded.description,
    mediaUrl: row.media_url || row.external_video_url || decoded.mediaUrl || '',
    mediaType: row.media_type === 'image' ? 'image' : 'video',
    status: row.status === 'published' ? 'published' : 'draft',
    displayOrder: Number(row.display_order ?? 0),
  };
}

function encodeEventDescription(description: string, bulletPoints: string[], mediaUrl: string): string {
  const cleanBullets = bulletPoints.map((b) => b.trim()).filter(Boolean);
  const meta = JSON.stringify({ b: cleanBullets, m: mediaUrl.trim() });
  return `${description.trim()}\n\n<!--EVENT_META:${meta}-->`;
}

function decodeEventDescription(raw: string | null | undefined): {
  description: string;
  bulletPoints: string[];
  mediaUrl: string;
} {
  if (!raw) return { description: '', bulletPoints: [], mediaUrl: '' };
  const match = raw.match(/\n*<!--EVENT_META:([\s\S]*?)-->\s*$/);
  if (!match) {
    return { description: raw, bulletPoints: [], mediaUrl: '' };
  }
  const description = raw.slice(0, match.index).trim();
  try {
    const parsed = JSON.parse(match[1]);
    return {
      description,
      bulletPoints: Array.isArray(parsed.b) ? parsed.b.map(String) : [],
      mediaUrl: typeof parsed.m === 'string' ? parsed.m : '',
    };
  } catch {
    return { description, bulletPoints: [], mediaUrl: '' };
  }
}

function mapEventRow(row: any): EventCmsItem {
  const decoded = decodeEventDescription(row.description);
  const url = row.booking_url || decoded.mediaUrl || '';
  const isVideo = /\.(mp4|mov|webm)(\?|$)/i.test(url);
  return {
    id: row.id,
    headline: row.headline || row.name || '',
    description: decoded.description,
    bulletPoints: decoded.bulletPoints,
    mediaUrl: url,
    mediaType: isVideo ? 'video' : 'image',
    status: row.status === 'published' ? 'published' : 'draft',
    displayOrder: Number(row.display_order ?? 0),
  };
}

// ─── PUBLIC READS ─────────────────────────────────────────────────────────────

export async function getPublishedPerformances(): Promise<PerformanceItem[]> {
  try {
    const supabase = createServerClient();
    const { data, error } = await (supabase.from('performances' as any) as any)
      .select('*')
      .eq('status', 'published')
      .is('deleted_at', null)
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error || !data) return [];
    return (data as any[]).map(mapPortfolioRow);
  } catch {
    return [];
  }
}

export async function getPublishedEvents(): Promise<EventCmsItem[]> {
  try {
    const supabase = createServerClient();
    const { data, error } = await (supabase.from('events' as any) as any)
      .select('*')
      .eq('status', 'published')
      .is('deleted_at', null)
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error || !data) return [];
    return (data as any[]).map(mapEventRow);
  } catch {
    return [];
  }
}

export async function getPublishedCmsSection<T = any>(section: CmsSectionKey): Promise<T | null> {
  if (section === 'performances') {
    const items = await getPublishedPerformances();
    return items as unknown as T;
  }
  if (section === 'events') {
    const items = await getPublishedEvents();
    return items as unknown as T;
  }
  return null;
}

// ─── ADMIN PERFORMANCES CRUD ──────────────────────────────────────────────────

export async function getAdminPerformances() {
  await requireAdmin();
  const supabase = createServerClient();
  const { data, error } = await (supabase.from('performances' as any) as any)
    .select('*')
    .is('deleted_at', null)
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) return { success: false, error: error.message, data: [] as PerformanceItem[] };
  return { success: true, data: ((data as any[]) || []).map(mapPortfolioRow) };
}

export async function savePerformance(input: {
  id?: string;
  heading: string;
  subheading?: string;
  description: string;
  mediaUrl: string;
  mediaId?: string | null;
  mediaType: 'video' | 'image';
}) {
  try {
    const ctx = await requireAdmin();
    const supabase = createServerClient();

    // Enforce max 3 videos in Performances
    if (input.mediaType === 'video') {
      const { data: existingVideos } = await (supabase.from('performances' as any) as any)
        .select('id')
        .eq('media_type', 'video')
        .is('deleted_at', null);

      const otherVideos = (existingVideos || []).filter((v: any) => v.id !== input.id);
      if (otherVideos.length >= 3) {
        return {
          success: false,
          error: 'Maximum limit of 3 videos reached for Performances. Please delete an existing video or upload an image.',
        };
      }
    }

    const now = new Date().toISOString();
    const row: Record<string, any> = {
      heading: input.heading.trim(),
      description: encodePerfDescription(input.description, input.subheading || '', input.mediaUrl),
      media_type: input.mediaType,
      status: 'published',
      published_at: now,
      updated_by: ctx.userId,
      updated_at: now,
    };

    if (input.mediaId) {
      if (input.mediaType === 'video') {
        row.video_media_id = input.mediaId;
      } else {
        row.image_media_id = input.mediaId;
      }
    }

    if (input.id) {
      const { error } = await (supabase.from('performances' as any) as any)
        .update(row)
        .eq('id', input.id);
      if (error) return { success: false, error: error.message };
    } else {
      const { error } = await (supabase.from('performances' as any) as any).insert({
        ...row,
        created_by: ctx.userId,
      });
      if (error) return { success: false, error: error.message };
    }

    revalidatePath('/');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Unauthorized' };
  }
}

export async function deletePerformance(id: string) {
  try {
    const ctx = await requireAdmin();
    const supabase = createServerClient();
    const { error } = await (supabase.from('performances' as any) as any)
      .update({ deleted_at: new Date().toISOString(), updated_by: ctx.userId })
      .eq('id', id);

    if (error) return { success: false, error: error.message };
    revalidatePath('/');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Unauthorized' };
  }
}

// ─── ADMIN EVENTS CRUD ────────────────────────────────────────────────────────

export async function getAdminEvents() {
  await requireAdmin();
  const supabase = createServerClient();
  const { data, error } = await (supabase.from('events' as any) as any)
    .select('*')
    .is('deleted_at', null)
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) return { success: false, error: error.message, data: [] as EventCmsItem[] };
  return { success: true, data: ((data as any[]) || []).map(mapEventRow) };
}

export async function saveEvent(input: {
  id?: string;
  headline: string;
  description: string;
  bulletPoints: string[];
  mediaUrl: string;
  mediaType: 'image' | 'video';
}) {
  try {
    const ctx = await requireAdmin();
    const supabase = createServerClient();

    // Enforce max 3 videos in Events
    if (input.mediaType === 'video') {
      const { data: allEvents } = await (supabase.from('events' as any) as any)
        .select('id, booking_url')
        .is('deleted_at', null);

      const otherVideos = (allEvents || []).filter(
        (e: any) =>
          e.id !== input.id && /\.(mp4|mov|webm)(\?|$)/i.test(e.booking_url || '')
      );
      if (otherVideos.length >= 3) {
        return {
          success: false,
          error: 'Maximum limit of 3 videos reached for Events. Please delete an existing video or upload an image.',
        };
      }
    }

    const now = new Date().toISOString();
    const row = {
      headline: input.headline.trim(),
      description: encodeEventDescription(input.description, input.bulletPoints, input.mediaUrl),
      status: 'published',
      published_at: now,
      updated_by: ctx.userId,
      updated_at: now,
    };

    if (input.id) {
      const { error } = await (supabase.from('events' as any) as any)
        .update(row)
        .eq('id', input.id);
      if (error) return { success: false, error: error.message };
    } else {
      const { error } = await (supabase.from('events' as any) as any).insert({
        ...row,
        created_by: ctx.userId,
      });
      if (error) return { success: false, error: error.message };
    }

    revalidatePath('/');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Unauthorized' };
  }
}

export async function deleteEvent(id: string) {
  try {
    const ctx = await requireAdmin();
    const supabase = createServerClient();
    const { error } = await (supabase.from('events' as any) as any)
      .update({ deleted_at: new Date().toISOString(), updated_by: ctx.userId })
      .eq('id', id);

    if (error) return { success: false, error: error.message };
    revalidatePath('/');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Unauthorized' };
  }
}
