import { NextRequest, NextResponse } from 'next/server';

import { AdminConfig } from '@/lib/admin.types';
import { getConfig } from '@/lib/config';
import { db } from '@/lib/db';
import { verifyPassword } from '@/lib/password';
import { SearchResult } from '@/lib/types';

import {
  getDefaultKidsModeConfig,
  resolveKidsCategories,
  resolveKidsFilterMode,
  resolveKidsTitles,
} from './catalog';
import { isKidsModeRequest } from './cookie';
import {
  filterKidsSearchResults,
  isFourDigitPin,
  isKidsSafeContent,
} from './filter';
import {
  KidsFilterMode,
  KidsModeConfig,
  KidsModePublicConfig,
  KidsTitle,
} from './types';

const pinAttempts = new Map<string, { count: number; lockedUntil: number }>();
const MAX_PIN_ATTEMPTS = 5;
const PIN_LOCK_MS = 30 * 1000;

export function getKidsModeConfigFromAdmin(
  adminConfig: AdminConfig
): KidsModeConfig {
  return {
    ...getDefaultKidsModeConfig(),
    ...(adminConfig.KidsModeConfig || {}),
    FilterMode: resolveKidsFilterMode(adminConfig.KidsModeConfig),
    Categories: resolveKidsCategories(adminConfig.KidsModeConfig),
  };
}

export async function getResolvedKidsCatalog(): Promise<{
  config: KidsModeConfig;
  titles: KidsTitle[];
  filterMode: KidsFilterMode;
  pinSet: boolean;
}> {
  const adminConfig = await getConfig();
  const config = getKidsModeConfigFromAdmin(adminConfig);
  return {
    config,
    titles: resolveKidsTitles(adminConfig.KidsModeConfig),
    filterMode: resolveKidsFilterMode(adminConfig.KidsModeConfig),
    pinSet: Boolean(adminConfig.KidsModeConfig?.PinHash),
  };
}

export async function getPublicKidsModeConfig(): Promise<KidsModePublicConfig> {
  const resolved = await getResolvedKidsCatalog();
  return {
    pinSet: resolved.pinSet,
    filterMode: resolved.filterMode,
    categories: resolveKidsCategories(resolved.config),
    titles: resolved.titles,
  };
}

export function sanitizeAdminConfigForClient(config: AdminConfig): AdminConfig {
  const cloned = JSON.parse(JSON.stringify(config)) as AdminConfig;
  if (cloned.KidsModeConfig) {
    const pinSet = Boolean(cloned.KidsModeConfig.PinHash);
    delete cloned.KidsModeConfig.PinHash;
    cloned.KidsModeConfig.PinSet = pinSet;
  }
  return cloned;
}

export async function isKidsModeActive(
  request: NextRequest,
  username?: string
): Promise<boolean> {
  if (await isKidsModeRequest(request, username)) {
    return true;
  }
  if (!username) {
    return false;
  }
  try {
    return await db.getKidsModeEnabled(username);
  } catch {
    return false;
  }
}

export async function persistKidsModeEnabled(
  username: string | undefined,
  enabled: boolean
): Promise<void> {
  if (!username) {
    return;
  }
  try {
    await db.setKidsModeEnabled(username, enabled);
  } catch {
    // localstorage 模式没有服务端用户存储，忽略即可
  }
}

export function checkPinRateLimit(key: string): string | null {
  const now = Date.now();
  const current = pinAttempts.get(key);
  if (current && current.lockedUntil > now) {
    return '尝试次数过多，请稍后再试';
  }
  return null;
}

export function recordPinFailure(key: string): void {
  const now = Date.now();
  const current = pinAttempts.get(key) || { count: 0, lockedUntil: 0 };
  const nextCount =
    current.lockedUntil > now ? current.count : current.count + 1;
  pinAttempts.set(key, {
    count: nextCount,
    lockedUntil: nextCount >= MAX_PIN_ATTEMPTS ? now + PIN_LOCK_MS : 0,
  });
}

export function clearPinFailures(key: string): void {
  pinAttempts.delete(key);
}

export async function verifyParentPin(pin: string): Promise<boolean> {
  if (!isFourDigitPin(pin)) {
    return false;
  }
  const adminConfig = await getConfig();
  const stored = adminConfig.KidsModeConfig?.PinHash;
  if (!stored) {
    return false;
  }
  return verifyPassword(pin, stored);
}

export async function filterSearchResultsForKidsMode(
  request: NextRequest,
  results: SearchResult[],
  username?: string
): Promise<SearchResult[]> {
  if (!(await isKidsModeActive(request, username))) {
    return results;
  }
  const { titles, filterMode } = await getResolvedKidsCatalog();
  return filterKidsSearchResults(results, titles, filterMode);
}

export async function assertKidsPlayable(
  request: NextRequest,
  candidate: {
    title?: string;
    doubanId?: string | number | null;
    year?: string;
    typeName?: string;
    desc?: string;
    className?: string;
  },
  username?: string
): Promise<NextResponse | null> {
  if (!(await isKidsModeActive(request, username))) {
    return null;
  }
  const { titles, filterMode } = await getResolvedKidsCatalog();
  if (isKidsSafeContent(titles, candidate, filterMode)) {
    return null;
  }
  return NextResponse.json(
    {
      error: '儿童模式已开启，这部影片暂不可观看',
      kidsModeBlocked: true,
    },
    { status: 403 }
  );
}

export function kidsModeBlockedResponse(): NextResponse {
  return NextResponse.json(
    {
      error: '儿童模式已开启，这部影片暂不可观看',
      kidsModeBlocked: true,
    },
    { status: 403 }
  );
}
