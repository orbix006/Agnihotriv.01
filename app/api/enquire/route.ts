import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createServerClient } from '@/lib/supabase/server';

const enquireSchema = z.object({
  name: z.string().min(1, 'Name is required.'),
  email: z.string().email('Valid email address is required.'),
  sourceLink: z.string().optional(),
  message: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = enquireSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { success: false, errors: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = result.data;
    const supabase = createServerClient();
    const sourceIdentifier = (data.sourceLink || 'direct-link').trim();

    // Insert into public.leads WITHOUT .select() (RLS allows anonymous INSERT, not SELECT)
    // NOTE: schema.txt defines public.leads.mobile as d_phone NOT NULL ('^\+?[0-9][0-9 \-]{6,17}$').
    // Passing '0000000000' keeps submissions working until the DB column is altered to nullable.
    const { error } = await (supabase.from('leads' as any) as any).insert({
      full_name: data.name.trim(),
      mobile: '0000000000',
      email: data.email.trim(),
      message: data.message?.trim() || 'Enquiry submitted via dedicated link.',
      source_page: `link:${sourceIdentifier}`,
      consent_given: true,
      consent_at: new Date().toISOString(),
      status: 'new',
    });

    if (error) {
      return NextResponse.json(
        { success: false, message: 'Unable to submit enquiry. Please try again.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Thank you! Your enquiry has been received.',
    });
  } catch {
    return NextResponse.json(
      { success: false, message: 'An unexpected error occurred.' },
      { status: 500 }
    );
  }
}
