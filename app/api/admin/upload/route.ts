import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/rbac';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50MB

export async function POST(req: NextRequest) {
  try {
    const ctx = await requireAdmin();
    const supabase = createServerClient();

    // Direct-to-storage metadata registration (bypasses 4.5MB serverless body limit)
    if (req.headers.get('content-type')?.includes('application/json')) {
      const body = await req.json();
      const { original_filename, bucket_id, storage_path, mime_type, file_type, file_size_bytes } = body;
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

      const { data: signedData } = await supabase.storage
        .from(bucket_id)
        .createSignedUrl(storage_path, 60 * 60 * 24 * 7);

      return NextResponse.json({
        success: true,
        id: asset.id,
        url: signedData?.signedUrl || '',
        type: file_type,
      });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ success: false, error: 'No file provided.' }, { status: 400 });
    }

    const isImage = ALLOWED_IMAGE_TYPES.includes(file.type);
    const isVideo = ALLOWED_VIDEO_TYPES.includes(file.type);

    if (!isImage && !isVideo) {
      return NextResponse.json(
        { success: false, error: 'Unsupported format. Allowed: JPG, PNG, WebP, AVIF, MP4, WebM.' },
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
    const bucketId = 'portfolio-private';

    const uploadContentType = file.type === 'video/quicktime' ? 'video/mp4' : file.type;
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
    return NextResponse.json(
      { success: false, error: err?.message || 'Unauthorized' },
      { status: 401 }
    );
  }
}
