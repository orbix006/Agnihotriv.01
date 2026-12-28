import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { consultationSchema } from '@/lib/validations/consultation';
import { createServerClient } from '@/lib/supabase/server';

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

    const data = result.data;
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const supabase =
      url && serviceKey
        ? createClient(url, serviceKey, { auth: { persistSession: false } })
        : createServerClient();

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

    // Insert into public.leads WITHOUT .select() (RLS allows anonymous INSERT, not SELECT)
    // NOTE: schema.txt defines public.leads.mobile as d_phone NOT NULL ('^\+?[0-9][0-9 \-]{6,17}$').
    // Passing '0000000000' keeps submissions working until the DB column is altered to nullable.
    const { error } = await (supabase.from('leads' as any) as any).insert({
      full_name: data.name,
      email: data.email,
      mobile: '0000000000',
      message: combinedMessage,
      source_page: req.headers.get('referer') || '/',
      consent_given: true,
      consent_at: new Date().toISOString(),
      status: 'new',
    });

    if (error) {
      console.error('[CONSULTATION SUBMIT ERROR]', error.message);
      return NextResponse.json(
        { success: false, message: `Unable to submit enquiry: ${error.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Enquiry received. Anubhuti will get back to you shortly.',
    });
  } catch (err: any) {
    console.error('[CONSULTATION EXCEPTION]', err);
    return NextResponse.json(
      { success: false, message: 'An unexpected error occurred.' },
      { status: 500 }
    );
  }
}
