'use client';

import { Baby } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { createPortal } from 'react-dom';

import { useKidsMode } from './KidsModeProvider';

interface KidsModeToggleProps {
  compact?: boolean;
}

export default function KidsModeToggle({
  compact = false,
}: KidsModeToggleProps) {
  const router = useRouter();
  const { enabled, pinSet, enable, disable } = useKidsMode();
  const [open, setOpen] = useState(false);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [offerPinSetup, setOfferPinSetup] = useState(false);

  const handleEnable = async () => {
    setLoading(true);
    setError('');
    try {
      await enable();
      router.push('/kids');
    } catch (err) {
      setError(err instanceof Error ? err.message : '开启失败');
    } finally {
      setLoading(false);
    }
  };

  const handleDisable = async () => {
    setLoading(true);
    setError('');
    try {
      if (pinSet) {
        await disable({ pin });
      } else {
        await disable({ confirm: true });
      }
      setOpen(false);
      setPin('');
      setOfferPinSetup(!pinSet);
      router.push('/');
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
              {pinSet ? (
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
                </>
              ) : (
                <p className='mt-2 text-sm text-gray-600 dark:text-gray-300'>
                  当前尚未设置家长 PIN。确认退出后，建议到管理面板设置 4 位
                  PIN，避免小朋友自行关闭儿童模式。
                </p>
              )}
              {error && <p className='mt-2 text-sm text-red-500'>{error}</p>}
              <div className='mt-4 flex gap-2'>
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
                  onClick={handleDisable}
                  disabled={loading || (pinSet && pin.length !== 4)}
                  className='flex-1 rounded-lg bg-green-600 px-3 py-2 text-sm text-white disabled:opacity-50'
                >
                  {loading ? '处理中...' : '确认退出'}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  const pinHint =
    offerPinSetup && typeof document !== 'undefined'
      ? createPortal(
          <div className='fixed inset-0 z-[1200] flex items-center justify-center bg-black/50 p-4'>
            <div className='w-full max-w-sm rounded-xl bg-white p-5 shadow-xl dark:bg-gray-900'>
              <h3 className='text-lg font-semibold'>建议设置家长 PIN</h3>
              <p className='mt-2 text-sm text-gray-600 dark:text-gray-300'>
                可在管理面板的「儿童模式管理」中设置 4 位 PIN。
              </p>
              <button
                onClick={() => setOfferPinSetup(false)}
                className='mt-4 w-full rounded-lg bg-green-600 px-3 py-2 text-sm text-white'
              >
                我知道了
              </button>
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
            setOpen(true);
          } else {
            handleEnable();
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
      {pinHint}
    </>
  );
}
