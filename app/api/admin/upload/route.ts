import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/rbac';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50MB
const BUCKET_ID = 'portfolio-private';

const EXT_TO_MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  avif: 'image/avif',
  mp4: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
};

function resolveMimeType(mimeType: string | undefined, filename: string): string {
  const normalized = (mimeType || '').toLowerCase().trim();
  if (normalized) return normalized;
  const ext = filename.split('.').pop()?.toLowerCase() || '';
  return EXT_TO_MIME[ext] || '';
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await requireAdmin();
    const supabase = createServerClient();

    // Direct-to-storage upload & metadata registration (bypasses 4.5MB serverless body limit)
    if (req.headers.get('content-type')?.includes('application/json')) {
      const body = await req.json();

      // Step 1: Issue a signed upload URL so the browser uploads large files straight to Supabase Storage
      if (body.action === 'signed-upload') {
        const filename = String(body.original_filename || 'upload.mp4');
        const fileSize = Number(body.file_size_bytes || 0);
        const resolvedMime = resolveMimeType(body.mime_type, filename);
        const isImage = ALLOWED_IMAGE_TYPES.includes(resolvedMime);
        const isVideo = ALLOWED_VIDEO_TYPES.includes(resolvedMime);

        if (!isImage && !isVideo) {
          return NextResponse.json(
            {
              success: false,
              error: `Unsupported format (${resolvedMime || 'unknown'}). Allowed: JPG, PNG, WebP, AVIF, MP4, WebM, MOV.`,
            },
            { status: 400 }
          );
        }

        if (isImage && fileSize > MAX_IMAGE_SIZE) {
          return NextResponse.json({ success: false, error: 'Image exceeds 5MB limit.' }, { status: 400 });
        }

        if (isVideo && fileSize > MAX_VIDEO_SIZE) {
          return NextResponse.json({ success: false, error: 'Video exceeds 50MB limit.' }, { status: 400 });
        }

        const ext = filename.split('.').pop()?.toLowerCase() || (isImage ? 'jpg' : 'mp4');
        const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const storagePath = `cms/${fileName}`;
        const uploadContentType = resolvedMime === 'video/quicktime' ? 'video/mp4' : resolvedMime;

        const { data: signedUpload, error: signErr } = await supabase.storage
          .from(BUCKET_ID)
          .createSignedUploadUrl(storagePath);

        if (signErr || !signedUpload?.token) {
          return NextResponse.json(
            {
              success: false,
              error: `Failed to create signed upload URL: ${signErr?.message || 'No upload token returned'}`,
            },
            { status: 500 }
          );
        }

        return NextResponse.json({
          success: true,
          bucketId: BUCKET_ID,
          storagePath: signedUpload.path || storagePath,
          token: signedUpload.token,
          signedUrl: signedUpload.signedUrl,
          uploadContentType,
          fileType: isImage ? 'image' : 'video',
        });
      }

      // Step 2: Register uploaded asset metadata in public.media_assets
      const { original_filename, bucket_id, storage_path, mime_type, file_type, file_size_bytes } = body;
      if (!original_filename || !bucket_id || !storage_path || !file_type) {
        return NextResponse.json(
          { success: false, error: 'Missing required media metadata fields.' },
          { status: 400 }
        );
      }

      const { data: asset, error: assetError } = await (supabase.from('media_assets' as any) as any)
        .insert({
          original_filename,
          bucket_id,
          storage_path,
          mime_type,
          file_type,
          file_size_bytes,
          visibility: 'private',
          is_published: false,
          uploaded_by: ctx.userId,
        })
        .select('id')
        .maybeSingle();

      if (assetError || !asset?.id) {
        return NextResponse.json(
          { success: false, error: `Media asset registration failed: ${assetError?.message || 'No asset ID returned'}` },
          { status: 500 }
        );
      }

      const { data: signedData, error: signedUrlError } = await supabase.storage
        .from(bucket_id)
        .createSignedUrl(storage_path, 60 * 60 * 24 * 7);

      if (signedUrlError || !signedData?.signedUrl) {
        return NextResponse.json(
          {
            success: false,
            error: `Failed to create signed playback URL: ${signedUrlError?.message || 'No signed URL returned'}`,
          },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        id: asset.id,
        url: signedData.signedUrl,
        type: file_type,
      });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ success: false, error: 'No file provided.' }, { status: 400 });
    }

    const resolvedMime = resolveMimeType(file.type, file.name);
    const isImage = ALLOWED_IMAGE_TYPES.includes(resolvedMime);
    const isVideo = ALLOWED_VIDEO_TYPES.includes(resolvedMime);

    if (!isImage && !isVideo) {
      return NextResponse.json(
        { success: false, error: 'Unsupported format. Allowed: JPG, PNG, WebP, AVIF, MP4, WebM, MOV.' },
        { status: 400 }
      );
    }

    if (isImage && file.size > MAX_IMAGE_SIZE) {
      return NextResponse.json({ success: false, error: 'Image exceeds 5MB limit.' }, { status: 400 });
    }

    if (isVideo && file.size > MAX_VIDEO_SIZE) {
      return NextResponse.json({ success: false, error: 'Video exceeds 50MB limit.' }, { status: 400 });
    }

    const ext = file.name.split('.').pop() || (isImage ? 'jpg' : 'mp4');
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const storagePath = `cms/${fileName}`;
    const bucketId = BUCKET_ID;

    const uploadContentType = resolvedMime === 'video/quicktime' ? 'video/mp4' : resolvedMime;
    const buffer = Buffer.from(await file.arrayBuffer());
    const { error: uploadError } = await supabase.storage
      .from(bucketId)
      .upload(storagePath, buffer, {
        contentType: uploadContentType,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { success: false, error: `Storage upload failed: ${uploadError.message}` },
        { status: 500 }
      );
    }

    // Register asset in public.media_assets
    const { data: asset, error: assetError } = await (supabase.from('media_assets' as any) as any)
      .insert({
        original_filename: file.name,
        bucket_id: bucketId,
        storage_path: storagePath,
        mime_type: uploadContentType,
        file_type: isImage ? 'image' : 'video',
        file_size_bytes: file.size,
        visibility: 'private',
        is_published: false,
        uploaded_by: ctx.userId,
      })
      .select('id')
      .maybeSingle();

    if (assetError || !asset?.id) {
      return NextResponse.json(
        { success: false, error: `Media asset registration failed: ${assetError?.message || 'No asset ID returned'}` },
        { status: 500 }
      );
    }

    const { data: signedData } = await supabase.storage
      .from(bucketId)
      .createSignedUrl(storagePath, 60 * 60 * 24 * 7);

    return NextResponse.json({
      success: true,
      id: asset.id,
      url: signedData?.signedUrl || '',
      type: isImage ? 'image' : 'video',
    });
  } catch (err: any) {
    const message = err?.message || 'Unexpected upload error.';
    const isAuthError = /unauthorized|forbidden/i.test(message);
    return NextResponse.json(
      { success: false, error: message },
      { status: isAuthError ? 401 : 500 }
    );
  }
}
