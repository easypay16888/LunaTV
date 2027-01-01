import defaultCatalog from './default-catalog.json';
import {
  KidsCategory,
  KidsMediaType,
  KidsModeConfig,
  KidsTitle,
} from './types';

export const KIDS_MODE_COOKIE = 'kids_mode';
export const KIDS_MODE_LOCK_COOKIE = 'kids_mode_lock';
export const KIDS_ALL_CATEGORY_ID = 'all';

export const DEFAULT_KIDS_CATEGORIES: KidsCategory[] =
  defaultCatalog.categories.map((category) => ({
    id: category.id,
    name: category.name,
  }));

export const DEFAULT_KIDS_TITLES: KidsTitle[] = defaultCatalog.titles.map(
  (title) => ({
    doubanId: title.doubanId,
    title: title.title,
    category: title.category,
    mediaType: title.mediaType as KidsMediaType,
    year: title.year,
    poster: title.poster,
    note: title.note,
  })
);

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

export function isKidsMediaType(value: unknown): value is KidsMediaType {
  return value === 'movie' || value === 'tv';
}
