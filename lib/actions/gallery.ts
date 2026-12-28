'use server';

import { revalidatePath } from 'next/cache';
import { createServerClient } from '../supabase/server';
import { requireAdmin } from '../rbac';

function getServiceHeaders(serviceKey: string): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    apikey: serviceKey,
  };
  if (!serviceKey.startsWith('sb_secret_')) {
    headers.Authorization = `Bearer ${serviceKey}`;
  }
  return headers;
}

export interface GalleryMediaItem {
  id: string;
  item_type: 'image' | 'video';
  media_id: string | null;
  media_url: string;
  thumbnail_url: string | null;
  title: string | null;
  alt_text: string | null;
  display_order: number;
  created_at: string;
}

async function resolveAssetUrl(
  supabase: ReturnType<typeof createServerClient>,
  asset: { bucket_id?: string; storage_path?: string } | null | undefined
): Promise<string> {
  if (!asset?.bucket_id || !asset?.storage_path) return '';
  if (asset.bucket_id === 'portfolio-private') {
    const { data } = await supabase.storage
      .from(asset.bucket_id)
      .createSignedUrl(asset.storage_path, 3600);
    return data?.signedUrl || '';
  }
  const { data } = supabase.storage.from(asset.bucket_id).getPublicUrl(asset.storage_path);
  return data?.publicUrl || '';
}

async function mapGalleryRow(
  supabase: ReturnType<typeof createServerClient>,
  row: any
): Promise<GalleryMediaItem> {
  const [mediaUrl, thumbUrl] = await Promise.all([
    resolveAssetUrl(supabase, row.media_asset),
    resolveAssetUrl(supabase, row.thumbnail_asset),
  ]);
  return {
    id: row.id,
    item_type: row.item_type === 'video' ? 'video' : 'image',
    media_id: row.media_id || null,
    media_url: mediaUrl || row.external_video_url || '',
    thumbnail_url: thumbUrl || null,
    title: row.title || null,
    alt_text: row.alt_text || row.title || 'Anubhuti Agnihotri — Gallery',
    display_order: row.display_order ?? 0,
    created_at: row.created_at,
  };
}

async function resolveAssetUrlViaFetch(
  url: string,
  headers: Record<string, string>,
  asset: { bucket_id?: string; storage_path?: string } | null | undefined
): Promise<string> {
  if (!asset?.bucket_id || !asset?.storage_path) return '';
  if (asset.bucket_id === 'portfolio-private') {
    const signRes = await fetch(
      `${url}/storage/v1/object/sign/${asset.bucket_id}/${asset.storage_path}`,
      {
        method: 'POST',
        headers,
        body: JSON.stringify({ expiresIn: 3600 }),
        cache: 'no-store',
      }
    );
    if (!signRes.ok) return '';
    const signJson = await signRes.json();
    const signedPath = signJson?.signedURL;
    if (!signedPath) return '';
    return signedPath.startsWith('http') ? signedPath : `${url}/storage/v1${signedPath}`;
  }
  return `${url}/storage/v1/object/public/${asset.bucket_id}/${asset.storage_path}`;
}

export async function getPublicGalleryItems(): Promise<GalleryMediaItem[]> {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/^["']|["']$/g, '');
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim().replace(/^["']|["']$/g, '');

    if (url && serviceKey) {
      const headers = getServiceHeaders(serviceKey);
      const select = encodeURIComponent(
        'id,item_type,title,alt_text,media_id,external_video_url,display_order,created_at,media_asset:media_assets!gallery_items_media_id_fkey(bucket_id,storage_path),thumbnail_asset:media_assets!gallery_items_thumbnail_media_id_fkey(bucket_id,storage_path)'
      );
      const res = await fetch(
        `${url}/rest/v1/gallery_items?select=${select}&status=eq.published&deleted_at=is.null&order=display_order.asc,created_at.asc`,
        { headers, cache: 'no-store' }
      );
      if (!res.ok) return [];
      const rows = (await res.json()) as any[];
      const mapped = await Promise.all(
        rows.map(async (row) => {
          const [mediaUrl, thumbUrl] = await Promise.all([
            resolveAssetUrlViaFetch(url, headers, row.media_asset),
            resolveAssetUrlViaFetch(url, headers, row.thumbnail_asset),
          ]);
          return {
            id: row.id,
            item_type: (row.item_type === 'video' ? 'video' : 'image') as 'image' | 'video',
            media_id: row.media_id || null,
            media_url: mediaUrl || row.external_video_url || '',
            thumbnail_url: thumbUrl || null,
            title: row.title || null,
            alt_text: row.alt_text || row.title || 'Anubhuti Agnihotri — Gallery',
            display_order: row.display_order ?? 0,
            created_at: row.created_at,
          };
        })
      );
      return mapped.filter((item) => Boolean(item.media_url));
    }

    const supabase = createServerClient();
    const { data, error } = await (supabase.from('gallery_items' as any) as any)
      .select(
        `
        id,
        item_type,
        title,
        alt_text,
        media_id,
        external_video_url,
        display_order,
        created_at,
        media_asset:media_assets!gallery_items_media_id_fkey(bucket_id, storage_path),
        thumbnail_asset:media_assets!gallery_items_thumbnail_media_id_fkey(bucket_id, storage_path)
      `
      )
      .eq('status', 'published')
      .is('deleted_at', null)
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (error || !data) return [];
    const mapped = await Promise.all((data as any[]).map((row) => mapGalleryRow(supabase, row)));
    return mapped.filter((item) => Boolean(item.media_url));
  } catch {
    return [];
  }
}

export async function getAdminGalleryItems(): Promise<GalleryMediaItem[]> {
  await requireAdmin();
  const supabase = createServerClient();
  const { data, error } = await (supabase.from('gallery_items' as any) as any)
    .select(
      `
      id,
      item_type,
      title,
      alt_text,
      media_id,
      external_video_url,
      display_order,
      created_at,
      media_asset:media_assets!gallery_items_media_id_fkey(bucket_id, storage_path),
      thumbnail_asset:media_assets!gallery_items_thumbnail_media_id_fkey(bucket_id, storage_path)
    `
    )
    .is('deleted_at', null)
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error || !data) return [];
  return Promise.all((data as any[]).map((row) => mapGalleryRow(supabase, row)));
}

export async function createGalleryItem(input: {
  itemType: 'image' | 'video';
  mediaId: string;
  title?: string;
  altText?: string;
  displayOrder?: number;
}) {
  try {
    await requireAdmin();
    const supabase = createServerClient();
    const { data, error } = await (supabase.from('gallery_items' as any) as any)
      .insert({
        item_type: input.itemType,
        media_id: input.mediaId,
        title: input.title || null,
        alt_text: input.altText || input.title || 'Anubhuti Agnihotri — Gallery',
        display_order: input.displayOrder ?? 0,
        status: 'published',
        published_at: new Date().toISOString(),
      })
      .select('id')
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath('/');
    revalidatePath('/admin/gallery');
    return { success: true, id: data?.id };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to add gallery item.' };
  }
}

export async function replaceGalleryItemMedia(
  id: string,
  mediaId: string,
  itemType: 'image' | 'video'
) {
  try {
    await requireAdmin();
    const supabase = createServerClient();
    const { error } = await (supabase.from('gallery_items' as any) as any)
      .update({
        media_id: mediaId,
        item_type: itemType,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);

    if (error) return { success: false, error: error.message };

    revalidatePath('/');
    revalidatePath('/admin/gallery');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to replace media.' };
  }
}

export async function updateGalleryItemOrder(items: { id: string; display_order: number }[]) {
  try {
    await requireAdmin();
    const supabase = createServerClient();
    await Promise.all(
      items.map((item) =>
        (supabase.from('gallery_items' as any) as any)
          .update({ display_order: item.display_order })
          .eq('id', item.id)
      )
    );
    revalidatePath('/');
    revalidatePath('/admin/gallery');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to update order.' };
  }
}

export async function deleteGalleryItem(id: string) {
  try {
    await requireAdmin();
    const supabase = createServerClient();
    const { error } = await (supabase.from('gallery_items' as any) as any)
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id);

    if (error) return { success: false, error: error.message };

    revalidatePath('/');
    revalidatePath('/admin/gallery');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to delete gallery item.' };
  }
}
