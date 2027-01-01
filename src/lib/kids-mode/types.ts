export type KidsFilterMode = 'strict' | 'extended';

export type KidsMediaType = 'movie' | 'tv';

export interface KidsCategory {
  id: string;
  name: string;
}

export interface KidsTitle {
  doubanId: string;
  title: string;
  category: string;
  mediaType?: KidsMediaType;
  note?: string;
  year?: string;
  poster?: string;
  rate?: string;
}

export interface KidsModeConfig {
  PinHash?: string;
  PinSet?: boolean;
  FilterMode: KidsFilterMode;
  Categories: KidsCategory[];
  Titles?: KidsTitle[];
}

export interface KidsModePublicConfig {
  pinSet: boolean;
  filterMode: KidsFilterMode;
  categories: KidsCategory[];
  titles: KidsTitle[];
}

export interface KidsModeStatus {
  enabled: boolean;
  pinSet: boolean;
  filterMode: KidsFilterMode;
}
