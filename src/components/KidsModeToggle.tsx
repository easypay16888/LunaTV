'use client';

import { Baby } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

import { getAuthInfoFromBrowserCookie } from '@/lib/auth';
import { fetchKidsModeStatus, saveKidsParentPin } from '@/lib/kids-mode/client';

import { useKidsMode } from './KidsModeProvider';

interface KidsModeToggleProps {
  compact?: boolean;
}

function canManageKidsPin(): boolean {
  const authInfo = getAuthInfoFromBrowserCookie();
  return authInfo?.role === 'owner' || authInfo?.role === 'admin';
}

export default function KidsModeToggle({
  compact = false,
}: KidsModeToggleProps) {
  const router = useRouter();
  const { enabled, pinSet, enable, disable, refresh } = useKidsMode();
  const [pinRequired, setPinRequired] = useState(pinSet);
  const [open, setOpen] = useState(false);
  const [setupOpen, setSetupOpen] = useState(false);
  const [pin, setPin] = useState('');
  const [setupPin, setSetupPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    setIsAdmin(canManageKidsPin());
  }, []);

  useEffect(() => {
    setPinRequired(pinSet);
  }, [pinSet]);

  const enterKidsMode = async () => {
    setLoading(true);
    setError('');
    try {
      await enable();
      setSetupOpen(false);
      setSetupPin('');
      router.push('/kids');
    } catch (err) {
      setError(err instanceof Error ? err.message : '开启失败');
    } finally {
      setLoading(false);
    }
  };

  const handleEnableClick = async () => {
    setError('');
    try {
      const status = await fetchKidsModeStatus();
      setPinRequired(status.pinSet);
      await refresh();
      if (!status.pinSet && canManageKidsPin()) {
        setSetupOpen(true);
        return;
      }
    } catch {
      if (!pinSet && canManageKidsPin()) {
        setSetupOpen(true);
        return;
      }
    }
    void enterKidsMode();
  };

  const handleSetPinAndEnter = async () => {
    if (setupPin.length !== 4) {
      setError('请输入 4 位数字 PIN');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await saveKidsParentPin(setupPin);
      await refresh();
      await enable();
      setSetupOpen(false);
      setSetupPin('');
      router.push('/kids');
    } catch (err) {
      setError(err instanceof Error ? err.message : '设置 PIN 失败');
    } finally {
      setLoading(false);
    }
  };

  const handleDisable = async (goToPinSetup = false) => {
    setLoading(true);
    setError('');
    try {
      if (pinRequired) {
        await disable({ pin });
      } else {
        await disable({ confirm: true });
      }
      setOpen(false);
      setPin('');
      if (goToPinSetup) {
        router.push('/admin?tab=kids');
      } else {
        router.push('/');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '退出失败');
    } finally {
      setLoading(false);
    }
  };

  const dialog =
    open && typeof document !== 'undefined'
      ? createPortal(
          <div className='fixed inset-0 z-[1200] flex items-center justify-center bg-black/50 p-4'>
            <div className='w-full max-w-sm rounded-xl bg-white p-5 shadow-xl dark:bg-gray-900'>
              <h3 className='text-lg font-semibold text-gray-900 dark:text-gray-100'>
                退出儿童模式
              </h3>
              {pinRequired ? (
                <>
                  <p className='mt-2 text-sm text-gray-600 dark:text-gray-300'>
                    请输入 4 位家长 PIN
                  </p>
                  <input
                    type='password'
                    inputMode='numeric'
                    maxLength={4}
                    value={pin}
                    onChange={(event) =>
                      setPin(event.target.value.replace(/\D/g, '').slice(0, 4))
                    }
                    className='mt-3 w-full rounded-lg border border-gray-300 px-3 py-2 text-center text-lg tracking-[0.5em] dark:border-gray-600 dark:bg-gray-800'
                    placeholder='••••'
                  />
                  {!isAdmin && (
                    <p className='mt-2 text-sm text-gray-600 dark:text-gray-300'>
                      家长 PIN
                      由管理员设置和修改。如需更改，请联系站长或管理员。
                    </p>
                  )}
                </>
              ) : (
                <div className='mt-2 space-y-2 text-sm text-gray-600 dark:text-gray-300'>
                  <p>
                    当前尚未设置家长
                    PIN。确认退出后，小朋友也可以自行关闭儿童模式。
                  </p>
                  {!isAdmin && (
                    <p>
                      只有管理员账号可以设置或修改家长
                      PIN。请联系站长或管理员完成设置。
                    </p>
                  )}
                </div>
              )}
              {error && <p className='mt-2 text-sm text-red-500'>{error}</p>}
              <div className='mt-4 flex flex-col gap-2'>
                <div className='flex gap-2'>
                  <button
                    onClick={() => {
                      setOpen(false);
                      setPin('');
                      setError('');
                    }}
                    className='flex-1 rounded-lg bg-gray-100 px-3 py-2 text-sm dark:bg-gray-800'
                  >
                    取消
                  </button>
                  <button
                    onClick={() => handleDisable(false)}
                    disabled={loading || (pinRequired && pin.length !== 4)}
                    className='flex-1 rounded-lg bg-green-600 px-3 py-2 text-sm text-white disabled:opacity-50'
                  >
                    {loading ? '处理中...' : '确认退出'}
                  </button>
                </div>
                {!pinRequired && isAdmin && (
                  <button
                    onClick={() => handleDisable(true)}
                    disabled={loading}
                    className='w-full rounded-lg border border-green-600 px-3 py-2 text-sm text-green-700 disabled:opacity-50 dark:text-green-300'
                  >
                    退出并去设置家长 PIN
                  </button>
                )}
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  const setupDialog =
    setupOpen && typeof document !== 'undefined'
      ? createPortal(
          <div className='fixed inset-0 z-[1200] flex items-center justify-center bg-black/50 p-4'>
            <div className='w-full max-w-sm rounded-xl bg-white p-5 shadow-xl dark:bg-gray-900'>
              <h3 className='text-lg font-semibold text-gray-900 dark:text-gray-100'>
                设置家长 PIN
              </h3>
              <p className='mt-2 text-sm text-gray-600 dark:text-gray-300'>
                开启儿童模式前，建议设置 4 位数字
                PIN。设置后，退出儿童模式需要验证。
              </p>
              <input
                type='password'
                inputMode='numeric'
                maxLength={4}
                value={setupPin}
                onChange={(event) =>
                  setSetupPin(event.target.value.replace(/\D/g, '').slice(0, 4))
                }
                className='mt-3 w-full rounded-lg border border-gray-300 px-3 py-2 text-center text-lg tracking-[0.5em] dark:border-gray-600 dark:bg-gray-800'
                placeholder='••••'
              />
              {error && <p className='mt-2 text-sm text-red-500'>{error}</p>}
              <div className='mt-4 flex flex-col gap-2'>
                <button
                  onClick={handleSetPinAndEnter}
                  disabled={loading || setupPin.length !== 4}
                  className='w-full rounded-lg bg-green-600 px-3 py-2 text-sm text-white disabled:opacity-50'
                >
                  {loading ? '处理中...' : '设置 PIN 并进入'}
                </button>
                <button
                  onClick={() => {
                    void enterKidsMode();
                  }}
                  disabled={loading}
                  className='w-full rounded-lg bg-gray-100 px-3 py-2 text-sm dark:bg-gray-800'
                >
                  暂不设密码，直接进入
                </button>
                <button
                  onClick={() => {
                    setSetupOpen(false);
                    setSetupPin('');
                    setError('');
                  }}
                  className='w-full rounded-lg px-3 py-2 text-sm text-gray-500'
                >
                  取消
                </button>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <button
        onClick={() => {
          if (enabled) {
            void fetchKidsModeStatus()
              .then((status) => {
                setPinRequired(status.pinSet);
              })
              .catch(() => undefined)
              .finally(() => {
                setOpen(true);
              });
          } else {
            void handleEnableClick();
          }
        }}
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
          enabled
            ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200'
            : 'bg-green-50 text-green-700 hover:bg-green-100 dark:bg-green-900/30 dark:text-green-300'
        }`}
        title={enabled ? '退出儿童模式' : '开启儿童模式'}
      >
        <Baby className='h-4 w-4' />
        {!compact && <span>{enabled ? '儿童模式中' : '儿童模式'}</span>}
      </button>
      {dialog}
      {setupDialog}
    </>
  );
}
