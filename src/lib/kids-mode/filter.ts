import { yellowWords } from '@/lib/yellow';

import { KidsFilterMode, KidsMediaType, KidsTitle } from './types';

export const KIDS_BLOCKLIST = [
  '恐怖',
  '惊悚',
  '血腥',
  '暴力',
  '色情',
  '情色',
  '成人',
  '限制级',
  '伦理',
  '犯罪',
  '黑帮',
  '杀人',
  '丧尸',
  '鬼片',
  '灵异',
  '惊悚片',
  '恐怖片',
  'r级',
  '18禁',
  '裸露',
  '情欲',
  '强奸',
  '毒品',
  '自杀',
  '虐杀',
  '肢解',
  'cult',
  'horror',
  'thriller',
  'erotic',
  'porn',
  'xxx',
  'gore',
  'slasher',
  'nude',
  ...yellowWords,
];

export const KIDS_SAFE_HINTS = [
  '动画',
  '儿童',
  '家庭',
  '亲子',
  '卡通',
  '动漫',
  '少儿',
  '童话',
  '益智',
  '科普',
  '自然',
  '地理',
  '纪录',
  'animation',
  'family',
  'kids',
  'cartoon',
];

export function normalizeKidsText(value?: string | number | null): string {
  return String(value || '')
    .toLowerCase()
    .replace(/[\s:：·・\-—_.,，。!！?？'"“”‘’()（）[\]【】]/g, '');
}

export function containsBlockedKeyword(
  ...parts: Array<string | undefined | null>
): boolean {
  const haystack = parts.filter(Boolean).join(' ').toLowerCase();
  if (!haystack) {
    return false;
  }
  return KIDS_BLOCKLIST.some((word) => haystack.includes(word.toLowerCase()));
}

export function containsSafeHint(
  ...parts: Array<string | undefined | null>
): boolean {
  const haystack = parts.filter(Boolean).join(' ').toLowerCase();
  if (!haystack) {
    return false;
  }
  return KIDS_SAFE_HINTS.some((word) => haystack.includes(word.toLowerCase()));
}

export function titlesLooselyMatch(left?: string, right?: string): boolean {
  const a = normalizeKidsText(left);
  const b = normalizeKidsText(right);
  if (!a || !b) {
    return false;
  }
  if (a === b) {
    return true;
  }
  // 避免过短词误伤，例如“龙”匹配到无关标题
  if (Math.min(a.length, b.length) < 2) {
    return false;
  }
  return a.includes(b) || b.includes(a);
}

export function findWhitelistTitle(
  titles: KidsTitle[],
  candidate: {
    title?: string;
    doubanId?: string | number | null;
    year?: string;
  }
): KidsTitle | undefined {
  const doubanId = candidate.doubanId ? String(candidate.doubanId) : '';
  if (doubanId && doubanId !== '0') {
    const byId = titles.find((item) => item.doubanId === doubanId);
    if (byId) {
      return byId;
    }
  }

  const matches = titles.filter((item) =>
    titlesLooselyMatch(item.title, candidate.title)
  );
  if (matches.length === 0) {
    return undefined;
  }
  if (candidate.year) {
    const yearMatch = matches.find(
      (item) => !item.year || item.year === candidate.year
    );
    if (yearMatch) {
      return yearMatch;
    }
  }
  return matches[0];
}

export function isWhitelistedContent(
  titles: KidsTitle[],
  candidate: {
    title?: string;
    doubanId?: string | number | null;
    year?: string;
  }
): boolean {
  return Boolean(findWhitelistTitle(titles, candidate));
}

export function isKidsSafeContent(
  titles: KidsTitle[],
  candidate: {
    title?: string;
    doubanId?: string | number | null;
    year?: string;
    typeName?: string;
    desc?: string;
    className?: string;
  },
  mode: KidsFilterMode
): boolean {
  if (
    containsBlockedKeyword(
      candidate.title,
      candidate.typeName,
      candidate.desc,
      candidate.className
    )
  ) {
    return false;
  }

  if (isWhitelistedContent(titles, candidate)) {
    return true;
  }

  if (mode !== 'extended') {
    return false;
  }

  return containsSafeHint(
    candidate.title,
    candidate.typeName,
    candidate.desc,
    candidate.className
  );
}

export function filterKidsSearchResults<
  T extends {
    title?: string;
    douban_id?: number;
    year?: string;
    type_name?: string;
    desc?: string;
    class?: string;
  }
>(results: T[], titles: KidsTitle[], mode: KidsFilterMode): T[] {
  return results.filter((result) =>
    isKidsSafeContent(
      titles,
      {
        title: result.title,
        doubanId: result.douban_id,
        year: result.year,
        typeName: result.type_name,
        desc: result.desc,
        className: result.class,
      },
      mode
    )
  );
}

export function searchKidsTitles(
  titles: KidsTitle[],
  query: string
): KidsTitle[] {
  const normalizedQuery = normalizeKidsText(query);
  if (!normalizedQuery) {
    return titles;
  }
  return titles.filter((item) => {
    const haystack = normalizeKidsText(
      `${item.title}${item.note || ''}${item.year || ''}`
    );
    return haystack.includes(normalizedQuery);
  });
}

export function filterKidsTitlesByCategory(
  titles: KidsTitle[],
  categoryId: string
): KidsTitle[] {
  if (!categoryId || categoryId === 'all') {
    return titles;
  }
  return titles.filter((item) => item.category === categoryId);
}

export function filterKidsTitlesByMediaType(
  titles: KidsTitle[],
  mediaType: 'all' | KidsMediaType
): KidsTitle[] {
  if (!mediaType || mediaType === 'all') {
    return titles;
  }
  return titles.filter((item) => {
    // 旧片单可能没有 mediaType，浏览时仍归入「全部」，并在电影/剧集筛选中保留，避免条目消失
    if (!item.mediaType) {
      return true;
    }
    return item.mediaType === mediaType;
  });
}

export function filterKidsBrowseTitles(
  titles: KidsTitle[],
  options: {
    categoryId?: string;
    mediaType?: 'all' | KidsMediaType;
    query?: string;
  }
): KidsTitle[] {
  const byCategory = filterKidsTitlesByCategory(
    titles,
    options.categoryId || 'all'
  );
  const byMediaType = filterKidsTitlesByMediaType(
    byCategory,
    options.mediaType || 'all'
  );
  return searchKidsTitles(byMediaType, options.query || '');
}

export function isFourDigitPin(pin: string): boolean {
  return /^\d{4}$/.test(pin);
}
