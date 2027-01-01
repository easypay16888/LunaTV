import { NextRequest } from 'next/server';

import { getAuthInfoFromCookie } from '@/lib/auth';
import { DoubanItem, DoubanResult } from '@/lib/types';

import { containsBlockedKeyword } from './filter';
import { getResolvedKidsCatalog, isKidsModeActive } from './server';

export async function maybeKidsDoubanResult(
  request: Request
): Promise<DoubanResult | null> {
  const nextRequest = request as NextRequest;
  const authInfo = getAuthInfoFromCookie(nextRequest);
  if (!(await isKidsModeActive(nextRequest, authInfo?.username))) {
    return null;
  }

  const { titles, filterMode } = await getResolvedKidsCatalog();
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('kidsCategory') || 'all';
  const list: DoubanItem[] = titles
    .filter((item) => category === 'all' || item.category === category)
    .map((item) => ({
      id: item.doubanId,
      title: item.title,
      poster: item.poster || '',
      rate: item.rate || '',
      year: item.year || '',
    }));

  if (filterMode === 'extended') {
    return {
      code: 200,
      message: '儿童模式扩展筛选',
      list,
    };
  }

  return {
    code: 200,
    message: '儿童模式白名单',
    list,
  };
}

export function filterDoubanListForKids(
  list: DoubanItem[],
  whitelistIds: Set<string>,
  mode: 'strict' | 'extended'
): DoubanItem[] {
  return list.filter((item) => {
    if (containsBlockedKeyword(item.title)) {
      return false;
    }
    if (whitelistIds.has(String(item.id))) {
      return true;
    }
    return mode === 'extended';
  });
}
