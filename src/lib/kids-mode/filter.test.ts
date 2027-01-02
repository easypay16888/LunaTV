import { DEFAULT_KIDS_CATEGORIES, DEFAULT_KIDS_TITLES } from './catalog';
import {
  containsBlockedKeyword,
  filterKidsBrowseTitles,
  filterKidsSearchResults,
  filterKidsTitlesByCategory,
  filterKidsTitlesByMediaType,
  isFourDigitPin,
  isKidsSafeContent,
  isWhitelistedContent,
  searchKidsTitles,
  sortKidsTitles,
  titlesLooselyMatch,
} from './filter';
import { KidsTitle } from './types';

const EXPECTED_CATEGORY_IDS = [
  'scifi-mech',
  'fantasy',
  'mystery',
  'growth',
  'comedy',
  'science-doc',
  'nature-history',
  'animated-series',
];

describe('kids mode catalog', () => {
  it('ships 548 verified titles across the eight kids categories', () => {
    expect(DEFAULT_KIDS_CATEGORIES).toHaveLength(8);
    expect(DEFAULT_KIDS_CATEGORIES.map((item) => item.id)).toEqual(
      EXPECTED_CATEGORY_IDS
    );
    expect(DEFAULT_KIDS_TITLES).toHaveLength(548);
    expect(
      DEFAULT_KIDS_TITLES.filter((item) => item.mediaType === 'movie')
    ).toHaveLength(306);
    expect(
      DEFAULT_KIDS_TITLES.filter((item) => item.mediaType === 'tv')
    ).toHaveLength(242);
    const categoryIds = new Set(DEFAULT_KIDS_CATEGORIES.map((item) => item.id));
    const doubanIds = new Set(DEFAULT_KIDS_TITLES.map((item) => item.doubanId));
    expect(doubanIds.size).toBe(548);
    const coveredCategories = new Set(
      DEFAULT_KIDS_TITLES.map((item) => item.category)
    );
    EXPECTED_CATEGORY_IDS.forEach((categoryId) => {
      expect(coveredCategories.has(categoryId)).toBe(true);
    });
    DEFAULT_KIDS_TITLES.forEach((title) => {
      expect(title.doubanId).toMatch(/^\d+$/);
      expect(title.title).toBeTruthy();
      expect(title.poster).toBeTruthy();
      expect(title.year).toMatch(/^\d{4}$/);
      expect(title.mediaType === 'movie' || title.mediaType === 'tv').toBe(
        true
      );
      expect(categoryIds.has(title.category)).toBe(true);
      expect(containsBlockedKeyword(title.title, title.note)).toBe(false);
    });
    const titles = DEFAULT_KIDS_TITLES.map((item) => item.title);
    expect(titles).toEqual(
      expect.arrayContaining(['愤怒的小鸟', '愤怒的小鸟2', '愤怒的小鸟3'])
    );
  });
});

describe('kids mode PIN validation', () => {
  it('accepts only 4-digit PINs', () => {
    expect(isFourDigitPin('1234')).toBe(true);
    expect(isFourDigitPin('0000')).toBe(true);
    expect(isFourDigitPin('123')).toBe(false);
    expect(isFourDigitPin('12345')).toBe(false);
    expect(isFourDigitPin('12a4')).toBe(false);
    expect(isFourDigitPin('')).toBe(false);
  });
});

describe('kids mode whitelist and filters', () => {
  it('matches curated titles and douban ids', () => {
    expect(isWhitelistedContent(DEFAULT_KIDS_TITLES, { title: '龙猫' })).toBe(
      true
    );
    expect(
      isWhitelistedContent(DEFAULT_KIDS_TITLES, { doubanId: 2131459 })
    ).toBe(true);
    expect(
      isWhitelistedContent(DEFAULT_KIDS_TITLES, { title: '电锯惊魂' })
    ).toBe(false);
  });

  it('does not treat short unrelated titles as matches', () => {
    expect(titlesLooselyMatch('龙猫', '龙')).toBe(false);
    expect(titlesLooselyMatch('玩具总动员', '玩具总动员3')).toBe(true);
  });

  it('blocks horror or adult keywords even in extended mode', () => {
    expect(containsBlockedKeyword('恐怖片', '动画')).toBe(true);
    expect(
      isKidsSafeContent(
        DEFAULT_KIDS_TITLES,
        { title: '儿童恐怖故事', typeName: '动画' },
        'extended'
      )
    ).toBe(false);
  });

  it('strict mode only allows whitelist titles', () => {
    const results = filterKidsSearchResults(
      [
        { title: '海底总动员', type_name: '动画' },
        { title: '某个普通动画', type_name: '动画' },
        { title: '恐怖游轮', type_name: '恐怖' },
      ],
      DEFAULT_KIDS_TITLES,
      'strict'
    );
    expect(results.map((item) => item.title)).toEqual(['海底总动员']);
  });

  it('extended mode keeps safe animation results and still blocks horror', () => {
    const results = filterKidsSearchResults(
      [
        { title: '海底总动员', type_name: '动画' },
        { title: '某个普通动画', type_name: '动画' },
        { title: '恐怖游轮', type_name: '恐怖' },
      ],
      DEFAULT_KIDS_TITLES,
      'extended'
    );
    expect(results.map((item) => item.title)).toEqual([
      '海底总动员',
      '某个普通动画',
    ]);
  });

  it('filters catalog search, categories, and media types', () => {
    expect(searchKidsTitles(DEFAULT_KIDS_TITLES, '龙猫')[0].title).toBe('龙猫');
    expect(
      filterKidsTitlesByCategory(DEFAULT_KIDS_TITLES, 'nature-history').length
    ).toBeGreaterThan(0);
    expect(filterKidsTitlesByCategory(DEFAULT_KIDS_TITLES, 'all')).toHaveLength(
      548
    );
    expect(
      filterKidsTitlesByMediaType(DEFAULT_KIDS_TITLES, 'movie')
    ).toHaveLength(306);
    expect(filterKidsTitlesByMediaType(DEFAULT_KIDS_TITLES, 'tv')).toHaveLength(
      242
    );
    expect(
      filterKidsBrowseTitles(DEFAULT_KIDS_TITLES, {
        categoryId: 'fantasy',
        mediaType: 'tv',
        query: '罗小黑',
      }).map((item) => item.title)
    ).toEqual(['罗小黑战记']);
  });

  it('keeps saved titles that omit mediaType visible in browse filters', () => {
    const legacyTitles: KidsTitle[] = [
      {
        doubanId: '1291560',
        title: '龙猫',
        category: 'fantasy',
      },
    ];
    expect(filterKidsTitlesByMediaType(legacyTitles, 'movie')).toHaveLength(1);
    expect(filterKidsTitlesByMediaType(legacyTitles, 'tv')).toHaveLength(1);
    expect(
      filterKidsBrowseTitles(legacyTitles, { mediaType: 'all', query: '龙猫' })
    ).toHaveLength(1);
  });
});

describe('kids mode year sorting', () => {
  const sampleTitles: KidsTitle[] = [
    { doubanId: '1', title: '甲', category: 'fantasy', year: '2010' },
    { doubanId: '2', title: '乙', category: 'fantasy', year: '2024' },
    { doubanId: '3', title: '丙', category: 'comedy', year: '1999' },
    { doubanId: '4', title: '丁', category: 'comedy', year: '2024' },
    { doubanId: '5', title: '戊', category: 'growth' },
    { doubanId: '6', title: '己', category: 'growth', year: 'unknown' },
    { doubanId: '7', title: '庚', category: 'mystery', year: '2010' },
  ];

  it('keeps curated default order', () => {
    expect(
      sortKidsTitles(sampleTitles, 'default').map((item) => item.title)
    ).toEqual(['甲', '乙', '丙', '丁', '戊', '己', '庚']);
    expect(sortKidsTitles(sampleTitles).map((item) => item.doubanId)).toEqual(
      sampleTitles.map((item) => item.doubanId)
    );
  });

  it('sorts newest first with stable ties and missing years last', () => {
    expect(
      sortKidsTitles(sampleTitles, 'year-desc').map((item) => item.title)
    ).toEqual(['乙', '丁', '甲', '庚', '丙', '戊', '己']);
  });

  it('sorts oldest first with stable ties and missing years last', () => {
    expect(
      sortKidsTitles(sampleTitles, 'year-asc').map((item) => item.title)
    ).toEqual(['丙', '甲', '庚', '乙', '丁', '戊', '己']);
  });

  it('composes year sorting with category, media type, and search', () => {
    const newestFantasy = filterKidsBrowseTitles(DEFAULT_KIDS_TITLES, {
      categoryId: 'fantasy',
      mediaType: 'movie',
      query: '',
      sortBy: 'year-desc',
    });
    expect(newestFantasy.length).toBeGreaterThan(1);
    const years = newestFantasy.map((item) => Number(item.year));
    for (let index = 1; index < years.length; index += 1) {
      expect(years[index - 1]).toBeGreaterThanOrEqual(years[index]);
    }

    const oldestBirds = filterKidsBrowseTitles(DEFAULT_KIDS_TITLES, {
      query: '愤怒的小鸟',
      sortBy: 'year-asc',
    }).map((item) => item.title);
    expect(oldestBirds).toEqual(['愤怒的小鸟', '愤怒的小鸟2', '愤怒的小鸟3']);
  });
});
