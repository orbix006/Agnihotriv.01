import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const path = typeof body.path === 'string' ? body.path : '/';
    const visitorId = typeof body.visitorId === 'string' ? body.visitorId : null;

    if (path.startsWith('/admin') || path.startsWith('/api')) {
      return NextResponse.json({ success: true, skipped: true });
    }

    const supabase = createServerClient();
    await (supabase as any).rpc('track_event', {
      p_event_type: 'page_view',
      p_page_path: path,
      p_visitor_id: visitorId,
      p_referrer: req.headers.get('referer') || null,
      p_user_agent: req.headers.get('user-agent') || null,
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false }, { status: 200 });
  }
}
