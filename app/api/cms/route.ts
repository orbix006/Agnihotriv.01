import { NextRequest, NextResponse } from 'next/server';
import { getPublishedCmsSection, CmsSectionKey } from '@/lib/actions/cms';

export async function GET(req: NextRequest) {
  const section = req.nextUrl.searchParams.get('section') as CmsSectionKey | null;
  if (!section) {
    return NextResponse.json({ success: false, error: 'Missing section parameter' }, { status: 400 });
  }

  const data = await getPublishedCmsSection(section);
  return NextResponse.json({ success: true, data });
}
