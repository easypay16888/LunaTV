import { NextRequest, NextResponse } from 'next/server';

import { KIDS_MODE_COOKIE, KIDS_MODE_LOCK_COOKIE } from './catalog';

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

function getSecret(): string {
  return process.env.PASSWORD || 'lunatv-kids-mode';
}

function bufferToHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array {
  const matches = hex.match(/.{1,2}/g) || [];
  return new Uint8Array(matches.map((byte) => parseInt(byte, 16)));
}

async function hmacSign(data: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(data));
  return bufferToHex(signature);
}

async function hmacVerify(
  data: string,
  signature: string,
  secret: string
): Promise<boolean> {
  try {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );
    return await crypto.subtle.verify(
      'HMAC',
      key,
      hexToBytes(signature),
      encoder.encode(data)
    );
  } catch {
    return false;
  }
}

export async function createKidsModeLockValue(
  username: string
): Promise<string> {
  const signature = await hmacSign(`${username}:kids-mode`, getSecret());
  return `${encodeURIComponent(username)}.${signature}`;
}

export async function verifyKidsModeLockValue(
  value: string | undefined,
  username?: string
): Promise<boolean> {
  if (!value) {
    return false;
  }
  const splitIndex = value.lastIndexOf('.');
  if (splitIndex <= 0) {
    return false;
  }
  const cookieUser = decodeURIComponent(value.slice(0, splitIndex));
  const signature = value.slice(splitIndex + 1);
  if (username && cookieUser !== username) {
    return false;
  }
  return hmacVerify(`${cookieUser}:kids-mode`, signature, getSecret());
}

export function readKidsModeCookie(request: NextRequest): boolean {
  return request.cookies.get(KIDS_MODE_COOKIE)?.value === '1';
}

export async function isKidsModeRequest(
  request: NextRequest,
  username?: string
): Promise<boolean> {
  if (readKidsModeCookie(request)) {
    return true;
  }
  const lockValue = request.cookies.get(KIDS_MODE_LOCK_COOKIE)?.value;
  return verifyKidsModeLockValue(lockValue, username);
}

function cookieSecure(request?: NextRequest): boolean {
  if (!request) {
    return process.env.NODE_ENV === 'production';
  }
  const forwarded = request.headers.get('x-forwarded-proto');
  return forwarded === 'https' || request.nextUrl.protocol === 'https:';
}

export function applyKidsModeCookies(
  response: NextResponse,
  options: {
    enabled: boolean;
    lockValue?: string | null;
    request?: NextRequest;
  }
): NextResponse {
  const secure = cookieSecure(options.request);
  if (options.enabled) {
    response.cookies.set(KIDS_MODE_COOKIE, '1', {
      path: '/',
      sameSite: 'lax',
      maxAge: COOKIE_MAX_AGE,
      secure,
    });
    if (options.lockValue) {
      response.cookies.set(KIDS_MODE_LOCK_COOKIE, options.lockValue, {
        path: '/',
        sameSite: 'lax',
        httpOnly: true,
        maxAge: COOKIE_MAX_AGE,
        secure,
      });
    }
  } else {
    response.cookies.set(KIDS_MODE_COOKIE, '', {
      path: '/',
      sameSite: 'lax',
      maxAge: 0,
      secure,
    });
    response.cookies.set(KIDS_MODE_LOCK_COOKIE, '', {
      path: '/',
      sameSite: 'lax',
      httpOnly: true,
      maxAge: 0,
      secure,
    });
  }
  return response;
}

export function readKidsModeFromDocumentCookie(): boolean {
  if (typeof document === 'undefined') {
    return false;
  }
  return document.cookie
    .split(';')
    .map((item) => item.trim())
    .some((item) => item === `${KIDS_MODE_COOKIE}=1`);
}

export function writeKidsModeDocumentCookie(enabled: boolean): void {
  if (typeof document === 'undefined') {
    return;
  }
  if (enabled) {
    document.cookie = `${KIDS_MODE_COOKIE}=1; path=/; max-age=${COOKIE_MAX_AGE}; samesite=lax`;
    localStorage.setItem(KIDS_MODE_COOKIE, '1');
  } else {
    document.cookie = `${KIDS_MODE_COOKIE}=; path=/; max-age=0; samesite=lax`;
    localStorage.removeItem(KIDS_MODE_COOKIE);
  }
}
