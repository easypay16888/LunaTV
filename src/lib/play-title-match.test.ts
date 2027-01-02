import {
  normalizePlayTitle,
  playSourceMatches,
  playTitlesMatch,
} from './play-title-match';

describe('normalizePlayTitle', () => {
  it('strips punctuation, spaces, and trailing years or edition suffixes', () => {
    expect(normalizePlayTitle('哈利·波特与魔法石')).toBe('哈利波特与魔法石');
    expect(normalizePlayTitle('哈利・波特与魔法石')).toBe('哈利波特与魔法石');
    expect(normalizePlayTitle('哈利·波特与魔法石2026')).toBe(
      '哈利波特与魔法石'
    );
    expect(normalizePlayTitle('哈利·波特与魔法石 (2026)')).toBe(
      '哈利波特与魔法石'
    );
    expect(normalizePlayTitle('哈利·波特与魔法石（2026）')).toBe(
      '哈利波特与魔法石'
    );
    expect(normalizePlayTitle('哈利·波特与魔法石(剧版)')).toBe(
      '哈利波特与魔法石'
    );
    expect(normalizePlayTitle('哈利·波特与魔法石（剧版）')).toBe(
      '哈利波特与魔法石'
    );
    expect(normalizePlayTitle('哈利·波特与魔法石 HD')).toBe('哈利波特与魔法石');
    expect(normalizePlayTitle('哈利·波特与魔法石 4K')).toBe('哈利波特与魔法石');
  });

  it('keeps sequel and season markers', () => {
    expect(normalizePlayTitle('愤怒的小鸟')).toBe('愤怒的小鸟');
    expect(normalizePlayTitle('愤怒的小鸟2')).toBe('愤怒的小鸟2');
    expect(normalizePlayTitle('人生切割术 第一季')).toBe('人生切割术第一季');
    expect(normalizePlayTitle('人生切割术 第二季')).toBe('人生切割术第二季');
    expect(normalizePlayTitle('银翼杀手2049')).toBe('银翼杀手2049');
  });
});

describe('playTitlesMatch', () => {
  it('matches Douban titles against source titles with year or edition suffixes', () => {
    expect(playTitlesMatch('哈利·波特与魔法石2026', '哈利·波特与魔法石')).toBe(
      true
    );
    expect(
      playTitlesMatch('哈利·波特与魔法石(剧版)', '哈利·波特与魔法石')
    ).toBe(true);
    expect(playTitlesMatch('哈利波特与魔法石', '哈利·波特与魔法石2026')).toBe(
      true
    );
  });

  it('does not collapse sequels into the original title', () => {
    expect(playTitlesMatch('愤怒的小鸟2', '愤怒的小鸟')).toBe(false);
    expect(playTitlesMatch('愤怒的小鸟', '愤怒的小鸟2')).toBe(false);
    expect(playTitlesMatch('人生切割术 第二季', '人生切割术 第一季')).toBe(
      false
    );
  });
});

describe('playSourceMatches', () => {
  it('matches the 2026 HBO series sources and rejects the 2001 movie', () => {
    const queryTitle = '哈利·波特与魔法石';
    const queryYear = '2026';

    expect(
      playSourceMatches(
        { title: '哈利·波特与魔法石2026', year: '2026' },
        queryTitle,
        queryYear
      )
    ).toBe(true);
    expect(
      playSourceMatches(
        { title: '哈利·波特与魔法石(剧版)', year: '2026' },
        queryTitle,
        queryYear
      )
    ).toBe(true);
    expect(
      playSourceMatches(
        { title: '哈利·波特与魔法石', year: '2001' },
        queryTitle,
        queryYear
      )
    ).toBe(false);
  });

  it('still requires the provided year even when titles normalize equally', () => {
    expect(
      playSourceMatches(
        { title: '哈利·波特与魔法石', year: '2001' },
        '哈利·波特与魔法石2026',
        '2026'
      )
    ).toBe(false);
    expect(
      playSourceMatches(
        { title: '哈利·波特与魔法石2026', year: '2026' },
        '哈利·波特与魔法石2026',
        '2026'
      )
    ).toBe(true);
  });

  it('does not match Angry Birds sequels when years are omitted', () => {
    expect(
      playSourceMatches({ title: '愤怒的小鸟2', year: '2019' }, '愤怒的小鸟')
    ).toBe(false);
    expect(
      playSourceMatches({ title: '愤怒的小鸟', year: '2016' }, '愤怒的小鸟')
    ).toBe(true);
  });
});
