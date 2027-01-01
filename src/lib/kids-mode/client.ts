import { readKidsModeFromDocumentCookie } from './cookie';
import { KidsModePublicConfig, KidsModeStatus, KidsTitle } from './types';

export async function fetchKidsModeStatus(): Promise<KidsModeStatus> {
  const response = await fetch('/api/kids-mode', {
    credentials: 'include',
    cache: 'no-store',
  });
  if (!response.ok) {
    return {
      enabled: readKidsModeFromDocumentCookie(),
      pinSet: false,
      filterMode: 'strict',
    };
  }
  return response.json();
}

export async function fetchKidsCatalog(): Promise<KidsModePublicConfig> {
  const response = await fetch('/api/kids-mode/catalog', {
    credentials: 'include',
    cache: 'no-store',
  });
  if (!response.ok) {
    throw new Error('获取儿童片单失败');
  }
  return response.json();
}

export async function saveKidsParentPin(pin: string): Promise<void> {
  const response = await fetch('/api/admin/kids-mode', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pin }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || '保存家长 PIN 失败');
  }
}

export async function enableKidsMode(): Promise<KidsModeStatus> {
  const response = await fetch('/api/kids-mode', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'enable' }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || '开启儿童模式失败');
  }
  return data;
}

export async function disableKidsMode(options: {
  pin?: string;
  confirm?: boolean;
}): Promise<KidsModeStatus> {
  const response = await fetch('/api/kids-mode', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'disable',
      pin: options.pin,
      confirm: options.confirm,
    }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || '退出儿童模式失败');
  }
  return data;
}

export function kidsTitleToDoubanItem(title: KidsTitle) {
  return {
    id: title.doubanId,
    title: title.title,
    poster: title.poster || '',
    rate: title.rate || '',
    year: title.year || '',
  };
}
