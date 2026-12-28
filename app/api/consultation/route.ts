import { NextRequest, NextResponse } from 'next/server';
import { consultationSchema } from '@/lib/validations/consultation';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const result = consultationSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { success: false, errors: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/^["']|["']$/g, '');
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim().replace(/^["']|["']$/g, '');

    if (!url || !serviceKey) {
      console.error('[CONSULTATION CONFIG ERROR]', {
        hasUrl: Boolean(url),
        hasServiceKey: Boolean(serviceKey),
      });
      return NextResponse.json(
        { success: false, message: 'Server configuration error: missing Supabase credentials.' },
        { status: 500 }
      );
    }

    const data = result.data;
    const detailsPrefix = [
      data.eventName ? `Event: ${data.eventName}` : null,
      data.eventDate ? `Date: ${data.eventDate}` : null,
      data.projectType ? `Type: ${data.projectType}` : null,
    ]
      .filter(Boolean)
      .join(' | ');

    const combinedMessage = detailsPrefix
      ? `[${detailsPrefix}]\n\n${data.message}`
      : data.message;

    // For sb_secret_ keys, only send `apikey` (sending `Authorization: Bearer sb_secret_...`
    // in @supabase/supabase-js@2.45.0 causes Supabase gateway to return "Invalid API key").
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      apikey: serviceKey,
      Prefer: 'return=minimal',
    };
    if (!serviceKey.startsWith('sb_secret_')) {
      headers.Authorization = `Bearer ${serviceKey}`;
    }

    const res = await fetch(`${url}/rest/v1/leads`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        source: 'form',
        full_name: data.name,
        email: data.email,
        mobile: (data as any).phone || body?.phone || null,
        message: combinedMessage,
        source_page: req.headers.get('referer') || '/',
        consent_given: true,
        consent_at: new Date().toISOString(),
        status: 'new',
      }),
    });

    if (!res.ok) {
      let errMsg = `HTTP ${res.status}`;
      try {
        const errJson = await res.json();
        errMsg = errJson?.message || errJson?.error_description || errMsg;
      } catch {
        // ignore non-JSON error body
      }
      console.error('[CONSULTATION SUBMIT ERROR]', {
        status: res.status,
        message: errMsg,
        urlHost: new URL(url).hostname,
        keyPrefix: serviceKey.slice(0, 10),
      });
      return NextResponse.json(
        { success: false, message: `Unable to submit enquiry: ${errMsg}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Enquiry received. Anubhuti will get back to you shortly.',
    });
  } catch (err: any) {
    console.error('[CONSULTATION EXCEPTION]', err?.message || err);
    return NextResponse.json(
      { success: false, message: 'An unexpected error occurred.' },
      { status: 500 }
    );
  }
}
