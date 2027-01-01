/* eslint-disable no-console */

import { NextRequest, NextResponse } from 'next/server';

import { getAuthInfoFromCookie } from '@/lib/auth';
import { getConfig, setCachedConfig } from '@/lib/config';
import { db } from '@/lib/db';
import {
  DEFAULT_KIDS_CATEGORIES,
  getDefaultKidsModeConfig,
  isKidsMediaType,
} from '@/lib/kids-mode/catalog';
import { isFourDigitPin } from '@/lib/kids-mode/filter';
import {
  getKidsModeConfigFromAdmin,
  getPublicKidsModeConfig,
} from '@/lib/kids-mode/server';
import { KidsCategory, KidsTitle } from '@/lib/kids-mode/types';
import { hashPassword } from '@/lib/password';

export const runtime = 'nodejs';

async function assertAdmin(request: NextRequest) {
  const storageType = process.env.NEXT_PUBLIC_STORAGE_TYPE || 'localstorage';
  if (storageType === 'localstorage') {
    return {
      error: NextResponse.json(
        { error: '不支持本地存储进行管理员配置' },
        { status: 400 }
      ),
    };
  }

  const authInfo = getAuthInfoFromCookie(request);
  if (!authInfo?.username) {
    return {
      error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }

  const config = await getConfig();
  if (authInfo.username !== process.env.USERNAME) {
    const user = config.UserConfig.Users.find(
      (item) => item.username === authInfo.username
    );
    if (!user || user.role !== 'admin' || user.banned) {
      return {
        error: NextResponse.json({ error: '权限不足' }, { status: 401 }),
      };
    }
  }

  return { config, username: authInfo.username };
}

function normalizeCategories(input: unknown): KidsCategory[] {
  if (!Array.isArray(input)) {
    return DEFAULT_KIDS_CATEGORIES.map((item) => ({ ...item }));
  }
  const categories = input
    .map((item) => ({
      id: String(item?.id || '').trim(),
      name: String(item?.name || '').trim(),
    }))
    .filter((item) => item.id && item.name && item.id !== 'all');
  return categories.length > 0
    ? categories
    : DEFAULT_KIDS_CATEGORIES.map((item) => ({ ...item }));
}

function normalizeTitles(input: unknown): KidsTitle[] | undefined {
  if (!Array.isArray(input)) {
    return undefined;
  }
  return input
    .map((item) => {
      const title: KidsTitle = {
        doubanId: String(item?.doubanId || '').trim(),
        title: String(item?.title || '').trim(),
        category: String(item?.category || '').trim(),
        note: item?.note ? String(item.note) : '',
        year: item?.year ? String(item.year) : '',
        poster: item?.poster ? String(item.poster) : '',
        rate: item?.rate ? String(item.rate) : '',
      };
      if (isKidsMediaType(item?.mediaType)) {
        title.mediaType = item.mediaType;
      }
      return title;
    })
    .filter((item) => item.doubanId && item.title && item.category);
}

export async function GET(request: NextRequest) {
  const auth = await assertAdmin(request);
  if (auth.error || !auth.config) {
    return auth.error;
  }

  const kidsConfig = getKidsModeConfigFromAdmin(auth.config);
  const publicConfig = await getPublicKidsModeConfig();

  return NextResponse.json(
    {
      pinSet: Boolean(auth.config.KidsModeConfig?.PinHash),
      filterMode: kidsConfig.FilterMode,
      categories: publicConfig.categories,
      titles: publicConfig.titles,
      usingDefaultCatalog: !Array.isArray(auth.config.KidsModeConfig?.Titles),
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function POST(request: NextRequest) {
  const auth = await assertAdmin(request);
  if (auth.error || !auth.config) {
    return auth.error;
  }

  try {
    const body = await request.json();
    const adminConfig = auth.config;
    const current = {
      ...getDefaultKidsModeConfig(),
      ...(adminConfig.KidsModeConfig || {}),
    };

    if (typeof body.pin === 'string') {
      if (!isFourDigitPin(body.pin)) {
        return NextResponse.json(
          { error: '家长 PIN 必须是 4 位数字' },
          { status: 400 }
        );
      }
      current.PinHash = hashPassword(body.pin);
    }

    if (body.clearPin === true) {
      delete current.PinHash;
    }

    if (body.filterMode === 'strict' || body.filterMode === 'extended') {
      current.FilterMode = body.filterMode;
    }

    if (body.categories) {
      current.Categories = normalizeCategories(body.categories);
    }

    if (body.titles) {
      current.Titles = normalizeTitles(body.titles);
    }

    if (body.resetCatalog === true) {
      delete current.Titles;
      current.Categories = DEFAULT_KIDS_CATEGORIES.map((item) => ({ ...item }));
    }

    adminConfig.KidsModeConfig = current;
    await db.saveAdminConfig(adminConfig);
    await setCachedConfig(adminConfig);

    return NextResponse.json(
      {
        ok: true,
        pinSet: Boolean(current.PinHash),
        filterMode: current.FilterMode,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('更新儿童模式配置失败:', error);
    return NextResponse.json(
      { error: '更新儿童模式配置失败' },
      { status: 500 }
    );
  }
}
