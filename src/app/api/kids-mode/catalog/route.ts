import { NextRequest, NextResponse } from 'next/server';

import { getAuthInfoFromCookie } from '@/lib/auth';
import { fetchDoubanData } from '@/lib/douban';
import { getPublicKidsModeConfig } from '@/lib/kids-mode/server';
import { KidsTitle } from '@/lib/kids-mode/types';

export const runtime = 'nodejs';

interface DoubanSubjectResponse {
  title?: string;
  year?: string;
  pic?: {
    large?: string;
    normal?: string;
  };
  rating?: {
    value?: number;
  };
}

async function fillMissingPoster(title: KidsTitle): Promise<KidsTitle> {
  if (title.poster) {
    return title;
  }
  const primaryKind = title.mediaType === 'tv' ? 'tv' : 'movie';
  const fallbackKind = primaryKind === 'tv' ? 'movie' : 'tv';
  try {
    const data = await fetchDoubanData<DoubanSubjectResponse>(
      `https://m.douban.com/rexxar/api/v2/${primaryKind}/${title.doubanId}`
    );
    return {
      ...title,
      poster: data.pic?.normal || data.pic?.large || title.poster,
      year: title.year || data.year,
      rate:
        title.rate ||
        (data.rating?.value ? data.rating.value.toFixed(1) : title.rate),
    };
  } catch {
    try {
      const data = await fetchDoubanData<DoubanSubjectResponse>(
        `https://m.douban.com/rexxar/api/v2/${fallbackKind}/${title.doubanId}`
      );
      return {
        ...title,
        poster: data.pic?.normal || data.pic?.large || title.poster,
        year: title.year || data.year,
        rate:
          title.rate ||
          (data.rating?.value ? data.rating.value.toFixed(1) : title.rate),
      };
    } catch {
      return title;
    }
  }
}

export async function GET(request: NextRequest) {
  const authInfo = getAuthInfoFromCookie(request);
  if (!authInfo) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const catalog = await getPublicKidsModeConfig();
  const titles = await Promise.all(catalog.titles.map(fillMissingPoster));
  return NextResponse.json(
    {
      ...catalog,
      titles,
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
