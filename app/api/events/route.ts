import { NextResponse } from 'next/server';
import { getPublishedEvents } from '@/lib/actions/cms';

export const dynamic = 'force-dynamic';

export async function GET() {
  const events = await getPublishedEvents();
  return NextResponse.json({
    success: true,
    data: events.map((e) => ({
      id: e.id,
      name: e.headline,
      description: e.description,
      bulletPoints: e.bulletPoints,
      image: e.mediaType === 'image' ? e.mediaUrl : undefined,
      video: e.mediaType === 'video' ? e.mediaUrl : undefined,
      mediaType: e.mediaType,
    })),
  });
}
