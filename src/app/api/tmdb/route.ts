import { NextRequest, NextResponse } from 'next/server';
import { fetchFranchiseMedia } from '@/lib/api/tmdb';
import { getFranchiseBundle } from '@/data/franchises';

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get('franchise');
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
    return NextResponse.json(
      { ok: false, error: 'Invalid or missing franchise query parameter' },
      { status: 400 }
    );
  }

  const bundle = getFranchiseBundle(slug);
  if (!bundle) {
    return NextResponse.json(
      { ok: false, error: 'Unknown franchise' },
      { status: 404 }
    );
  }

  const result = await fetchFranchiseMedia(slug, bundle.franchise.tmdb);
  if (!result.ok) {
    return NextResponse.json(result, { status: 502 });
  }

  return NextResponse.json(result, {
    headers: {
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
