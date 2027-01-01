import { KidsCategory, KidsModeConfig, KidsTitle } from './types';

export const KIDS_MODE_COOKIE = 'kids_mode';
export const KIDS_MODE_LOCK_COOKIE = 'kids_mode_lock';
export const KIDS_ALL_CATEGORY_ID = 'all';

export const DEFAULT_KIDS_CATEGORIES: KidsCategory[] = [
  { id: 'mech-scifi', name: '机械与科幻' },
  { id: 'fantasy', name: '奇幻冒险' },
  { id: 'friendship', name: '友情与成长' },
  { id: 'comedy', name: '轻松喜剧' },
  { id: 'nature', name: '自然与地理' },
];

export const DEFAULT_KIDS_TITLES: KidsTitle[] = [
  {
    doubanId: '2131459',
    title: '机器人总动员',
    category: 'mech-scifi',
    note: '小机器人瓦力守护地球的温暖科幻动画。',
    year: '2008',
    poster:
      'https://img3.doubanio.com/view/photo/m_ratio_poster/public/p2934742160.jpg',
    rate: '9.3',
  },
  {
    doubanId: '11026735',
    title: '超能陆战队',
    category: 'mech-scifi',
    note: '天才少年与暖心机器人大白的成长冒险。',
    year: '2014',
    poster:
      'https://img3.doubanio.com/view/photo/m_ratio_poster/public/p2224568669.jpg',
    rate: '8.8',
  },
  {
    doubanId: '1428878',
    title: '赛车总动员',
    category: 'mech-scifi',
    note: '赛车小镇里关于友谊与坚持的轻松故事。',
    year: '2006',
    poster:
      'https://img3.doubanio.com/view/photo/m_ratio_poster/public/p593931509.jpg',
    rate: '8.2',
  },
  {
    doubanId: '35426925',
    title: '机器人之梦',
    category: 'mech-scifi',
    note: '小狗与机器人之间安静而动人的友谊。',
    year: '2023',
    poster:
      'https://img3.doubanio.com/view/photo/m_ratio_poster/public/p2928203369.jpg',
    rate: '9.1',
  },
  {
    doubanId: '35936983',
    title: '超级无敌掌门狗：企鹅的复仇',
    category: 'mech-scifi',
    note: '掌门狗与主人阿高的幽默发明冒险。',
    year: '2024',
    poster:
      'https://img9.doubanio.com/view/photo/m_ratio_poster/public/p2914283404.jpg',
    rate: '7.8',
  },
  {
    doubanId: '1291560',
    title: '龙猫',
    category: 'fantasy',
    note: '姐妹俩在乡间遇见龙猫的温柔奇幻故事。',
    year: '1988',
    poster:
      'https://img9.doubanio.com/view/photo/m_ratio_poster/public/p2540924496.jpg',
    rate: '9.2',
  },
  {
    doubanId: '1307811',
    title: '魔女宅急便',
    category: 'fantasy',
    note: '小魔女琪琪学会独立与帮助他人。',
    year: '1989',
    poster:
      'https://img3.doubanio.com/view/photo/m_ratio_poster/public/p456676352.jpg',
    rate: '8.8',
  },
  {
    doubanId: '1291583',
    title: '天空之城',
    category: 'fantasy',
    note: '少年少女寻找天空之城的奇幻冒险。',
    year: '1986',
    poster:
      'https://img2.doubanio.com/view/photo/m_ratio_poster/public/p2892409201.jpg',
    rate: '9.2',
  },
  {
    doubanId: '1959877',
    title: '崖上的波妞',
    category: 'fantasy',
    note: '海边小镇上人鱼公主波妞的纯真故事。',
    year: '2008',
    poster:
      'https://img3.doubanio.com/view/photo/m_ratio_poster/public/p2627847859.jpg',
    rate: '8.6',
  },
  {
    doubanId: '2353023',
    title: '驯龙高手',
    category: 'fantasy',
    note: '少年与龙成为朋友，学会勇气与理解。',
    year: '2010',
    poster:
      'https://img9.doubanio.com/view/photo/m_ratio_poster/public/p2210954024.jpg',
    rate: '8.8',
  },
  {
    doubanId: '1418019',
    title: '大闹天宫',
    category: 'fantasy',
    note: '经典国产动画，孙悟空大闹天宫。',
    year: '1961',
    poster:
      'https://img3.doubanio.com/view/photo/m_ratio_poster/public/p2184505167.jpg',
    rate: '9.4',
  },
  {
    doubanId: '25662329',
    title: '疯狂动物城',
    category: 'friendship',
    note: '兔子警官与狐狸搭档破解谜案、学会包容。',
    year: '2016',
    poster:
      'https://img9.doubanio.com/view/photo/m_ratio_poster/public/p2924128964.jpg',
    rate: '9.3',
  },
  {
    doubanId: '1291575',
    title: '玩具总动员',
    category: 'friendship',
    note: '玩具们学会分享与珍惜友谊。',
    year: '1995',
    poster:
      'https://img9.doubanio.com/view/photo/m_ratio_poster/public/p2565956404.jpg',
    rate: '8.6',
  },
  {
    doubanId: '1858711',
    title: '玩具总动员3',
    category: 'friendship',
    note: '长大与告别中依然珍贵的友情。',
    year: '2010',
    poster:
      'https://img3.doubanio.com/view/photo/m_ratio_poster/public/p1283675359.jpg',
    rate: '8.9',
  },
  {
    doubanId: '10533913',
    title: '头脑特工队',
    category: 'friendship',
    note: '认识情绪，理解成长中的自己。',
    year: '2015',
    poster:
      'https://img3.doubanio.com/view/photo/m_ratio_poster/public/p2874927470.jpg',
    rate: '8.9',
  },
  {
    doubanId: '1303021',
    title: '小鞋子',
    category: 'friendship',
    note: '兄妹互相扶持、珍惜身边小事的温暖故事。',
    year: '1997',
    poster:
      'https://img9.doubanio.com/view/photo/m_ratio_poster/public/p2165511465.jpg',
    rate: '9.2',
  },
  {
    doubanId: '36319595',
    title: '窗边的小豆豆',
    category: 'friendship',
    note: '小豆豆在巴学园快乐成长的故事。',
    year: '2023',
    poster:
      'https://img2.doubanio.com/view/photo/m_ratio_poster/public/p2930517151.jpg',
    rate: '8.2',
  },
  {
    doubanId: '1291586',
    title: '海底总动员',
    category: 'friendship',
    note: '小丑鱼爸爸穿越海洋寻找儿子。',
    year: '2003',
    poster:
      'https://img2.doubanio.com/view/photo/m_ratio_poster/public/p1755893801.jpg',
    rate: '8.5',
  },
  {
    doubanId: '1793491',
    title: '美食总动员',
    category: 'comedy',
    note: '小老鼠雷米追逐料理梦想的欢乐喜剧。',
    year: '2007',
    poster:
      'https://img9.doubanio.com/view/photo/m_ratio_poster/public/p1411413214.jpg',
    rate: '8.6',
  },
  {
    doubanId: '3287562',
    title: '神偷奶爸',
    category: 'comedy',
    note: '超级坏蛋遇见三个孩子后变得柔软。',
    year: '2010',
    poster:
      'https://img3.doubanio.com/view/photo/m_ratio_poster/public/p792776858.jpg',
    rate: '8.7',
  },
  {
    doubanId: '1907966',
    title: '疯狂原始人',
    category: 'comedy',
    note: '原始人一家勇敢走向新世界的喜剧冒险。',
    year: '2013',
    poster:
      'https://img3.doubanio.com/view/photo/m_ratio_poster/public/p1867084027.jpg',
    rate: '8.7',
  },
  {
    doubanId: '1301811',
    title: '鳄鱼波鞋走天涯',
    category: 'comedy',
    note: '小男孩与鳄鱼成为朋友的轻松旅程。',
    year: '1995',
    poster:
      'https://img2.doubanio.com/view/photo/m_ratio_poster/public/p2188484411.jpg',
    rate: '9.0',
  },
  {
    doubanId: '33387357',
    title: '地球脉动 第三季',
    category: 'nature',
    note: '跟随镜头认识地球上的动物与自然奇观。',
    year: '2023',
    poster:
      'https://img3.doubanio.com/view/photo/m_ratio_poster/public/p2900052007.jpg',
    rate: '9.7',
  },
  {
    doubanId: '33387353',
    title: '七个世界，一个星球',
    category: 'nature',
    note: '走遍七大洲，看见多样的自然世界。',
    year: '2019',
    poster:
      'https://img3.doubanio.com/view/photo/m_ratio_poster/public/p2572676219.jpg',
    rate: '9.7',
  },
  {
    doubanId: '26694967',
    title: '航拍中国 第一季',
    category: 'nature',
    note: '从空中认识中国的山川河流与城市。',
    year: '2017',
    poster:
      'https://img9.doubanio.com/view/photo/m_ratio_poster/public/p2453950384.jpg',
    rate: '9.1',
  },
];

export function getDefaultKidsModeConfig(): KidsModeConfig {
  return {
    FilterMode: 'strict',
    Categories: DEFAULT_KIDS_CATEGORIES.map((category) => ({ ...category })),
  };
}

export function resolveKidsCategories(
  config?: KidsModeConfig | null
): KidsCategory[] {
  if (config?.Categories && config.Categories.length > 0) {
    return config.Categories;
  }
  return DEFAULT_KIDS_CATEGORIES.map((category) => ({ ...category }));
}

export function resolveKidsTitles(config?: KidsModeConfig | null): KidsTitle[] {
  if (config?.Titles && Array.isArray(config.Titles)) {
    return config.Titles;
  }
  return DEFAULT_KIDS_TITLES.map((title) => ({ ...title }));
}

export function resolveKidsFilterMode(
  config?: KidsModeConfig | null
): 'strict' | 'extended' {
  return config?.FilterMode === 'extended' ? 'extended' : 'strict';
}
