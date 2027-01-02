const EDITION_SUFFIXES = [
  '剧版',
  '美版',
  '电影版',
  '台版',
  '港版',
  '日版',
  '韩版',
  '英版',
  '国语版',
  '粤语版',
  '国语',
  '粤语',
  '中字',
  '中文字幕',
  '英语',
  '原声',
  '超清',
  '高清',
  '蓝光',
  'hd',
  '4k',
  '1080p',
  '720p',
];

const PUNCTUATION_PATTERN =
  /[\s:：·・\-—–_.,，。!！?？'"“”‘’()（）[\]【】<>《》/\\|+＋]/g;

function toHalfWidth(value: string): string {
  return value
    .replace(/[\uFF01-\uFF5E]/g, (char) =>
      String.fromCharCode(char.charCodeAt(0) - 0xfee0)
    )
    .replace(/\u3000/g, ' ');
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function stripTrailingYear(value: string): string {
  const parenthesized = value.replace(
    /[([{（【]\s*(?:19|20)\d{2}\s*[)\]}）】]$/g,
    ''
  );
  if (parenthesized !== value) {
    return parenthesized;
  }

  const matched = value.match(/^(.*?)((?:19|20)\d{2})$/);
  if (!matched) {
    return value;
  }

  const remaining = matched[1];
  // 保留纯年份标题，以及《银翼杀手2049》这类片名本身带年份的作品
  if (!remaining || remaining.length < 2) {
    return value;
  }
  const year = Number(matched[2]);
  if (year < 1900 || year > 2035) {
    return value;
  }
  return remaining;
}

function stripTrailingEdition(value: string): string {
  const suffixAlt = EDITION_SUFFIXES.map(escapeRegExp).join('|');
  const parenthesized = new RegExp(
    `[([{（【]\\s*(?:${suffixAlt})\\s*[)\\]}）】]$`,
    'i'
  );
  const withoutParen = value.replace(parenthesized, '');
  if (withoutParen !== value) {
    return withoutParen;
  }

  const lower = value.toLowerCase();
  for (const suffix of EDITION_SUFFIXES) {
    if (lower.endsWith(suffix) && value.length > suffix.length) {
      return value.slice(0, value.length - suffix.length);
    }
  }
  return value;
}

export function normalizePlayTitle(title?: string | null): string {
  let value = toHalfWidth(String(title || '')).trim();
  if (!value) {
    return '';
  }

  let previous = '';
  while (value !== previous) {
    previous = value;
    value = stripTrailingYear(value).trim();
    value = stripTrailingEdition(value).trim();
  }

  return value.toLowerCase().replace(PUNCTUATION_PATTERN, '');
}

export function playYearsMatch(
  resultYear?: string | null,
  queryYear?: string | null
): boolean {
  if (!queryYear) {
    return true;
  }
  return (
    String(resultYear || '').toLowerCase() === String(queryYear).toLowerCase()
  );
}

export function playTitlesMatch(
  resultTitle?: string | null,
  queryTitle?: string | null
): boolean {
  const normalizedResult = normalizePlayTitle(resultTitle);
  const normalizedQuery = normalizePlayTitle(queryTitle);
  return Boolean(normalizedResult) && normalizedResult === normalizedQuery;
}

export function playSourceMatches(
  result: { title?: string | null; year?: string | null },
  queryTitle?: string | null,
  queryYear?: string | null
): boolean {
  return (
    playTitlesMatch(result.title, queryTitle) &&
    playYearsMatch(result.year, queryYear)
  );
}
