'use client';

import { useEffect, useMemo, useState } from 'react';

import { DEFAULT_KIDS_TITLES } from '@/lib/kids-mode/catalog';
import { normalizeKidsText, searchKidsTitles } from '@/lib/kids-mode/filter';
import { KidsCategory, KidsFilterMode, KidsTitle } from '@/lib/kids-mode/types';

export default function KidsModeAdmin() {
  const [pin, setPin] = useState('');
  const [pinSet, setPinSet] = useState(false);
  const [filterMode, setFilterMode] = useState<KidsFilterMode>('strict');
  const [categories, setCategories] = useState<KidsCategory[]>([]);
  const [titles, setTitles] = useState<KidsTitle[]>([]);
  const [usingDefaultCatalog, setUsingDefaultCatalog] = useState(true);
  const [titleQuery, setTitleQuery] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [draft, setDraft] = useState<KidsTitle>({
    doubanId: '',
    title: '',
    category: '',
    note: '',
    year: '',
  });
  const [newCategory, setNewCategory] = useState('');

  const load = async () => {
    const response = await fetch('/api/admin/kids-mode', { cache: 'no-store' });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || '加载失败');
      return;
    }
    setPinSet(Boolean(data.pinSet));
    setFilterMode(data.filterMode === 'extended' ? 'extended' : 'strict');
    setCategories(data.categories || []);
    setTitles(data.titles || DEFAULT_KIDS_TITLES);
    setUsingDefaultCatalog(Boolean(data.usingDefaultCatalog));
  };

  useEffect(() => {
    load();
  }, []);

  const visibleTitles = useMemo(() => {
    const indexed = titles.map((item, index) => ({ item, index }));
    const query = titleQuery.trim();
    if (!query) {
      return indexed;
    }
    const matched = new Set(
      searchKidsTitles(titles, query).map(
        (item) => `${item.doubanId}:${item.title}`
      )
    );
    const normalizedQuery = normalizeKidsText(query);
    return indexed.filter(({ item }) => {
      if (matched.has(`${item.doubanId}:${item.title}`)) {
        return true;
      }
      return normalizeKidsText(item.doubanId).includes(normalizedQuery);
    });
  }, [titles, titleQuery]);

  const save = async (payload: Record<string, unknown>) => {
    setError('');
    setMessage('');
    const response = await fetch('/api/admin/kids-mode', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || '保存失败');
      return;
    }
    setMessage('已保存');
    await load();
  };

  return (
    <div className='space-y-6'>
      {error && <p className='text-sm text-red-500'>{error}</p>}
      {message && <p className='text-sm text-green-600'>{message}</p>}

      <div
        className={`rounded-lg border px-4 py-3 text-sm ${
          pinSet
            ? 'border-green-200 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-900/20 dark:text-green-200'
            : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-200'
        }`}
      >
        家长 PIN 当前状态：<strong>{pinSet ? '已设置' : '未设置'}</strong>
        {!pinSet && '。建议设置 4 位数字 PIN，避免小朋友自行退出儿童模式。'}
      </div>

      <section className='rounded-lg border border-gray-200 p-4 dark:border-gray-700'>
        <h3 className='mb-3 font-semibold'>家长 PIN</h3>
        <p className='mb-3 text-sm text-gray-500'>
          设置 4 位数字 PIN 后，退出儿童模式需要验证。当前状态：
          {pinSet ? '已设置' : '未设置'}
        </p>
        <div className='flex flex-wrap gap-2'>
          <input
            value={pin}
            onChange={(event) =>
              setPin(event.target.value.replace(/\D/g, '').slice(0, 4))
            }
            placeholder='输入 4 位 PIN'
            className='rounded-lg border px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800'
          />
          <button
            onClick={() => save({ pin })}
            className='rounded-lg bg-green-600 px-3 py-2 text-sm text-white'
          >
            保存 PIN
          </button>
          <button
            onClick={() => save({ clearPin: true })}
            className='rounded-lg bg-gray-600 px-3 py-2 text-sm text-white'
          >
            清除 PIN
          </button>
        </div>
      </section>

      <section className='rounded-lg border border-gray-200 p-4 dark:border-gray-700'>
        <h3 className='mb-3 font-semibold'>筛选模式</h3>
        <div className='flex flex-col gap-2 text-sm'>
          <label className='flex items-center gap-2'>
            <input
              type='radio'
              checked={filterMode === 'strict'}
              onChange={() => setFilterMode('strict')}
            />
            严格白名单模式（默认，仅展示已审核片目）
          </label>
          <label className='flex items-center gap-2'>
            <input
              type='radio'
              checked={filterMode === 'extended'}
              onChange={() => setFilterMode('extended')}
            />
            扩展儿童筛选模式（白名单 +
            安全动画/家庭内容，并拦截恐怖/成人关键词）
          </label>
        </div>
        <button
          onClick={() => save({ filterMode })}
          className='mt-3 rounded-lg bg-blue-600 px-3 py-2 text-sm text-white'
        >
          保存筛选模式
        </button>
      </section>

      <section className='rounded-lg border border-gray-200 p-4 dark:border-gray-700'>
        <div className='mb-3 flex items-center justify-between'>
          <h3 className='font-semibold'>儿童分类</h3>
          <button
            onClick={() =>
              save({
                resetCatalog: true,
              })
            }
            className='text-sm text-blue-600'
          >
            恢复内置 {DEFAULT_KIDS_TITLES.length} 部精选片单
          </button>
        </div>
        {usingDefaultCatalog && (
          <p className='mb-3 text-sm text-gray-500'>
            当前使用内置精选片单，保存后将写入站点存储。
          </p>
        )}
        <div className='mb-3 flex flex-wrap gap-2'>
          {categories.map((category) => (
            <span
              key={category.id}
              className='inline-flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1 text-sm dark:bg-gray-800'
            >
              {category.name}
              <button
                onClick={() =>
                  setCategories((prev) =>
                    prev.filter((item) => item.id !== category.id)
                  )
                }
              >
                ×
              </button>
            </span>
          ))}
        </div>
        <div className='flex gap-2'>
          <input
            value={newCategory}
            onChange={(event) => setNewCategory(event.target.value)}
            placeholder='新分类名称'
            className='rounded-lg border px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800'
          />
          <button
            onClick={() => {
              if (!newCategory.trim()) return;
              setCategories((prev) => [
                ...prev,
                {
                  id: `custom-${Date.now()}`,
                  name: newCategory.trim(),
                },
              ]);
              setNewCategory('');
            }}
            className='rounded-lg bg-green-600 px-3 py-2 text-sm text-white'
          >
            添加分类
          </button>
          <button
            onClick={() => save({ categories, titles })}
            className='rounded-lg bg-blue-600 px-3 py-2 text-sm text-white'
          >
            保存分类和片单
          </button>
        </div>
      </section>

      <section className='rounded-lg border border-gray-200 p-4 dark:border-gray-700'>
        <div className='mb-3 flex flex-wrap items-center justify-between gap-2'>
          <h3 className='font-semibold'>儿童片目（{titles.length}）</h3>
          <input
            value={titleQuery}
            onChange={(event) => setTitleQuery(event.target.value)}
            placeholder='搜索片名、简介或豆瓣 ID'
            className='w-full rounded-lg border px-3 py-2 text-sm sm:w-64 dark:border-gray-600 dark:bg-gray-800'
          />
        </div>
        <div className='mb-4 grid gap-2 sm:grid-cols-2'>
          <input
            value={draft.title}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, title: event.target.value }))
            }
            placeholder='片名'
            className='rounded-lg border px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800'
          />
          <input
            value={draft.doubanId}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, doubanId: event.target.value }))
            }
            placeholder='豆瓣 ID'
            className='rounded-lg border px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800'
          />
          <select
            value={draft.category}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, category: event.target.value }))
            }
            className='rounded-lg border px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800'
          >
            <option value=''>选择分类</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <select
            value={draft.mediaType || ''}
            onChange={(event) =>
              setDraft((prev) => ({
                ...prev,
                mediaType:
                  event.target.value === 'tv'
                    ? 'tv'
                    : event.target.value === 'movie'
                    ? 'movie'
                    : undefined,
              }))
            }
            className='rounded-lg border px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800'
          >
            <option value=''>类型（可选）</option>
            <option value='movie'>电影</option>
            <option value='tv'>剧集与纪录片</option>
          </select>
          <input
            value={draft.year || ''}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, year: event.target.value }))
            }
            placeholder='年份'
            className='rounded-lg border px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800'
          />
          <input
            value={draft.note || ''}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, note: event.target.value }))
            }
            placeholder='简介'
            className='rounded-lg border px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 sm:col-span-2'
          />
        </div>
        <button
          onClick={() => {
            if (!draft.title || !draft.doubanId || !draft.category) return;
            setTitles((prev) => [...prev, draft]);
            setDraft({
              doubanId: '',
              title: '',
              category: '',
              note: '',
              year: '',
            });
          }}
          className='mb-4 rounded-lg bg-green-600 px-3 py-2 text-sm text-white'
        >
          添加到片单
        </button>
        <div className='max-h-[32rem] space-y-2 overflow-y-auto pr-1'>
          {visibleTitles.map(({ item, index }) => (
            <div
              key={`${item.doubanId}-${index}`}
              className='flex flex-wrap items-center justify-between gap-2 rounded-lg bg-gray-50 px-3 py-2 text-sm dark:bg-gray-800'
            >
              <div>
                <div className='font-medium'>
                  {item.title}（{item.doubanId}）
                </div>
                <div className='text-xs text-gray-500'>
                  {categories.find((category) => category.id === item.category)
                    ?.name || item.category}{' '}
                  ·{' '}
                  {item.mediaType === 'tv'
                    ? '剧集与纪录片'
                    : item.mediaType === 'movie'
                    ? '电影'
                    : '未标注类型'}
                  {item.note ? ` · ${item.note}` : ''}
                </div>
              </div>
              <button
                onClick={() =>
                  setTitles((prev) => prev.filter((_, i) => i !== index))
                }
                className='text-red-500'
              >
                删除
              </button>
            </div>
          ))}
          {visibleTitles.length === 0 && (
            <p className='py-4 text-center text-sm text-gray-500'>
              没有找到匹配的片目
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
