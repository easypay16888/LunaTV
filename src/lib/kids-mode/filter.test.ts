import { DEFAULT_KIDS_CATEGORIES, DEFAULT_KIDS_TITLES } from './catalog';
import {
  containsBlockedKeyword,
  filterKidsSearchResults,
  filterKidsTitlesByCategory,
  isFourDigitPin,
  isKidsSafeContent,
  isWhitelistedContent,
  searchKidsTitles,
  titlesLooselyMatch,
} from './filter';

describe('kids mode catalog', () => {
  it('ships 25 verified titles across the five kids categories', () => {
    expect(DEFAULT_KIDS_TITLES).toHaveLength(25);
    const categoryIds = new Set(DEFAULT_KIDS_CATEGORIES.map((item) => item.id));
    DEFAULT_KIDS_TITLES.forEach((title) => {
      expect(title.doubanId).toMatch(/^\d+$/);
      expect(title.title).toBeTruthy();
      expect(categoryIds.has(title.category)).toBe(true);
    });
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

  it('filters catalog search and categories', () => {
    expect(searchKidsTitles(DEFAULT_KIDS_TITLES, '龙猫')[0].title).toBe('龙猫');
    expect(
      filterKidsTitlesByCategory(DEFAULT_KIDS_TITLES, 'nature')
    ).toHaveLength(3);
    expect(filterKidsTitlesByCategory(DEFAULT_KIDS_TITLES, 'all')).toHaveLength(
      25
    );
  });
});
