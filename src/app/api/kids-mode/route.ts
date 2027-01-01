import { NextRequest, NextResponse } from 'next/server';

import { getAuthInfoFromCookie } from '@/lib/auth';
import {
  applyKidsModeCookies,
  createKidsModeLockValue,
} from '@/lib/kids-mode/cookie';
import {
  checkPinRateLimit,
  clearPinFailures,
  getResolvedKidsCatalog,
  isKidsModeActive,
  persistKidsModeEnabled,
  recordPinFailure,
  verifyParentPin,
} from '@/lib/kids-mode/server';

export const runtime = 'nodejs';

function resolveUsername(request: NextRequest): string | null {
  const authInfo = getAuthInfoFromCookie(request);
  if (!authInfo) {
    return null;
  }
  return authInfo.username || process.env.USERNAME || 'localuser';
}

export async function GET(request: NextRequest) {
  const username = resolveUsername(request);
  if (!username) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const enabled = await isKidsModeActive(request, username);
  const { pinSet, filterMode } = await getResolvedKidsCatalog();
  const response = NextResponse.json(
    { enabled, pinSet, filterMode },
    { headers: { 'Cache-Control': 'no-store' } }
  );

  if (enabled) {
    const lockValue = pinSet ? await createKidsModeLockValue(username) : null;
    applyKidsModeCookies(response, {
      enabled: true,
      lockValue,
      request,
    });
    await persistKidsModeEnabled(username, true);
  }

  return response;
}

export async function POST(request: NextRequest) {
  const username = resolveUsername(request);
  if (!username) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const action = body?.action;
    const { pinSet } = await getResolvedKidsCatalog();

    if (action === 'enable') {
      await persistKidsModeEnabled(username, true);
      const lockValue = pinSet
        ? await createKidsModeLockValue(username)
        : null;
      const response = NextResponse.json(
        { enabled: true, pinSet, ok: true },
        { headers: { 'Cache-Control': 'no-store' } }
      );
      return applyKidsModeCookies(response, {
        enabled: true,
        lockValue,
        request,
      });
    }

    if (action === 'disable') {
      const rateKey = `${username}:${
        request.headers.get('x-forwarded-for') || 'local'
      }`;
      const limited = checkPinRateLimit(rateKey);
      if (limited) {
        return NextResponse.json({ error: limited }, { status: 429 });
      }

      if (pinSet) {
        const pin = typeof body?.pin === 'string' ? body.pin : '';
        const ok = await verifyParentPin(pin);
        if (!ok) {
          recordPinFailure(rateKey);
          return NextResponse.json(
            { error: '家长 PIN 不正确' },
            { status: 403 }
          );
        }
        clearPinFailures(rateKey);
      } else if (body?.confirm !== true) {
        return NextResponse.json(
          { error: '请确认退出儿童模式', needConfirm: true, pinSet: false },
          { status: 400 }
        );
      }

      await persistKidsModeEnabled(username, false);
      const response = NextResponse.json(
        { enabled: false, pinSet, ok: true },
        { headers: { 'Cache-Control': 'no-store' } }
      );
      return applyKidsModeCookies(response, {
        enabled: false,
        request,
      });
    }

    return NextResponse.json({ error: '无效操作' }, { status: 400 });
  } catch (error) {
    return NextResponse.json(
      { error: '儿童模式切换失败', details: (error as Error).message },
      { status: 500 }
    );
  }
}
