'use client';

import { useEffect, useMemo, useState } from 'react';

import {
  clearAllFavorites,
  getAllFavorites,
  getAllPlayRecords,
  subscribeToDataUpdates,
} from '@/lib/db.client';
import {
  fetchKidsCatalog,
  kidsTitleToDoubanItem,
} from '@/lib/kids-mode/client';
import {
  filterKidsBrowseTitles,
  filterKidsTitlesByCategory,
  filterKidsTitlesByMediaType,
  KidsSortBy,
} from '@/lib/kids-mode/filter';
import { KidsCategory, KidsMediaType, KidsTitle } from '@/lib/kids-mode/types';

import CapsuleSwitch from '@/components/CapsuleSwitch';
import ContinueWatching from '@/components/ContinueWatching';
import VideoCard from '@/components/VideoCard';

type MediaFilter = 'all' | KidsMediaType;

export default function KidsBrowse() {
  const [activeTab, setActiveTab] = useState<'home' | 'favorites'>('home');
  const [categories, setCategories] = useState<KidsCategory[]>([]);
  const [titles, setTitles] = useState<KidsTitle[]>([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [mediaType, setMediaType] = useState<MediaFilter>('all');
  const [sortBy, setSortBy] = useState<KidsSortBy>('default');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [favoriteItems, setFavoriteItems] = useState<
    Array<{
      id: string;
      source: string;
      title: string;
      poster: string;
      episodes: number;
      source_name: string;
      year?: string;
      currentEpisode?: number;
      search_title?: string;
    }>
  >([]);

  useEffect(() => {
    const load = async () => {
      try {
        const catalog = await fetchKidsCatalog();
        setCategories(catalog.categories);
        setTitles(catalog.titles);
      } catch {
        setTitles([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const mediaScopedTitles = useMemo(
    () => filterKidsTitlesByMediaType(titles, mediaType),
    [titles, mediaType]
  );

  const visibleTitles = useMemo(
    () =>
      filterKidsBrowseTitles(titles, {
        categoryId: activeCategory,
        mediaType,
        query,
        sortBy,
      }),
    [titles, activeCategory, mediaType, query, sortBy]
  );

  const categoryCounts = useMemo(() => {
    const searched = filterKidsBrowseTitles(mediaScopedTitles, { query });
    const counts: Record<string, number> = { all: searched.length };
    categories.forEach((category) => {
      counts[category.id] = filterKidsTitlesByCategory(
        searched,
        category.id
      ).length;
    });
    return counts;
  }, [categories, mediaScopedTitles, query]);

  const movieCount = useMemo(
    () =>
      filterKidsBrowseTitles(titles, {
        categoryId: activeCategory,
        mediaType: 'movie',
        query,
      }).length,
    [titles, activeCategory, query]
  );
  const tvCount = useMemo(
    () =>
      filterKidsBrowseTitles(titles, {
        categoryId: activeCategory,
        mediaType: 'tv',
        query,
      }).length,
    [titles, activeCategory, query]
  );
  const allMediaCount = useMemo(
    () =>
      filterKidsBrowseTitles(titles, {
        categoryId: activeCategory,
        mediaType: 'all',
        query,
      }).length,
    [titles, activeCategory, query]
  );

  const allowedTitleSet = useMemo(
    () => new Set(titles.map((item) => item.title.replace(/\s+/g, ''))),
    [titles]
  );

  useEffect(() => {
    if (activeTab !== 'favorites') {
      return;
    }
    const loadFavorites = async () => {
      const allFavorites = await getAllFavorites();
      const allPlayRecords = await getAllPlayRecords();
      const sorted = Object.entries(allFavorites)
        .sort(([, a], [, b]) => b.save_time - a.save_time)
        .map(([key, fav]) => {
          const plusIndex = key.indexOf('+');
          return {
            id: key.slice(plusIndex + 1),
            source: key.slice(0, plusIndex),
            title: fav.title,
            year: fav.year,
            poster: fav.cover,
            episodes: fav.total_episodes,
            source_name: fav.source_name,
            currentEpisode: allPlayRecords[key]?.index,
            search_title: fav.search_title,
          };
        })
        .filter((item) =>
          allowedTitleSet.has(
            (item.search_title || item.title).replace(/\s+/g, '')
          )
        );
      setFavoriteItems(sorted);
    };
    loadFavorites();
    return subscribeToDataUpdates('favoritesUpdated', () => {
      loadFavorites();
    });
  }, [activeTab, allowedTitleSet]);

  return (
    <div className='px-2 sm:px-10 py-4 sm:py-8 overflow-visible'>
      <div className='mb-6 text-center'>
        <h1 className='text-2xl font-bold text-green-700 dark:text-green-400'>
          儿童模式
        </h1>
        <p className='mt-1 text-sm text-gray-500 dark:text-gray-400'>
          精选适合小朋友观看的影片、剧集和纪录片
        </p>
      </div>

      <div className='mb-6 flex justify-center'>
        <CapsuleSwitch
          options={[
            { label: '精选', value: 'home' },
            { label: '收藏', value: 'favorites' },
          ]}
          active={activeTab}
          onChange={(value) => setActiveTab(value as 'home' | 'favorites')}
        />
      </div>

      {activeTab === 'favorites' ? (
        <section>
          <div className='mb-4 flex items-center justify-between'>
            <h2 className='text-xl font-bold'>儿童收藏</h2>
            {favoriteItems.length > 0 && (
              <button
                className='text-sm text-gray-500'
                onClick={async () => {
                  await clearAllFavorites();
                  setFavoriteItems([]);
                }}
              >
                清空
              </button>
            )}
          </div>
          <div className='grid grid-cols-3 gap-x-2 gap-y-14 sm:grid-cols-[repeat(auto-fill,_minmax(11rem,_1fr))] sm:gap-x-8'>
            {favoriteItems.map((item) => (
              <VideoCard
                key={item.id + item.source}
                query={item.search_title}
                {...item}
                from='favorite'
                type={item.episodes > 1 ? 'tv' : ''}
              />
            ))}
            {favoriteItems.length === 0 && (
              <div className='col-span-full py-8 text-center text-gray-500'>
                暂无儿童收藏
              </div>
            )}
          </div>
        </section>
      ) : (
        <>
          <ContinueWatching kidsOnly titles={titles} />
          <div className='mb-4 mx-auto max-w-xl'>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder='搜索片名或简介'
              className='w-full rounded-full border border-gray-200 bg-white px-4 py-2 text-sm shadow-sm outline-none focus:border-green-500 dark:border-gray-700 dark:bg-gray-900'
            />
          </div>
          <div className='mb-4 flex flex-col items-center gap-2 sm:flex-row sm:flex-wrap sm:justify-center'>
            <div className='flex flex-wrap justify-center gap-2'>
              {(
                [
                  { id: 'all', name: '全部', count: allMediaCount },
                  { id: 'movie', name: '电影', count: movieCount },
                  { id: 'tv', name: '剧集与纪录片', count: tvCount },
                ] as Array<{ id: MediaFilter; name: string; count: number }>
              ).map((item) => (
                <button
                  key={item.id}
                  onClick={() => setMediaType(item.id)}
                  className={`rounded-full px-3 py-1.5 text-sm ${
                    mediaType === item.id
                      ? 'bg-emerald-600 text-white'
                      : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200'
                  }`}
                >
                  {item.name}
                  <span className='ml-1 text-xs opacity-80'>{item.count}</span>
                </button>
              ))}
            </div>
            <div className='flex flex-wrap justify-center gap-2'>
              {(
                [
                  { id: 'default', name: '精选默认' },
                  { id: 'year-desc', name: '按时间最新' },
                  { id: 'year-asc', name: '按时间最早' },
                ] as Array<{ id: KidsSortBy; name: string }>
              ).map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSortBy(item.id)}
                  className={`rounded-full px-3 py-1.5 text-sm ${
                    sortBy === item.id
                      ? 'bg-sky-600 text-white'
                      : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200'
                  }`}
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>
          <div className='mb-6 flex flex-wrap justify-center gap-2'>
            {[{ id: 'all', name: '全部' }, ...categories].map((category) => (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={`rounded-full px-3 py-1.5 text-sm ${
                  activeCategory === category.id
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200'
                }`}
              >
                {category.name}
                <span className='ml-1 text-xs opacity-80'>
                  {categoryCounts[category.id] ?? 0}
                </span>
              </button>
            ))}
          </div>
          <div className='grid grid-cols-3 gap-x-2 gap-y-14 sm:grid-cols-[repeat(auto-fill,_minmax(11rem,_1fr))] sm:gap-x-8'>
            {loading
              ? Array.from({ length: 10 }).map((_, index) => (
                  <div
                    key={index}
                    className='aspect-[2/3] animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800'
                  />
                ))
              : visibleTitles.map((item) => {
                  const doubanItem = kidsTitleToDoubanItem(item);
                  return (
                    <div key={item.doubanId} className='w-full'>
                      <VideoCard
                        from='douban'
                        title={doubanItem.title}
                        poster={doubanItem.poster}
                        douban_id={Number(doubanItem.id)}
                        rate={doubanItem.rate}
                        year={doubanItem.year}
                        type={item.mediaType === 'tv' ? 'tv' : 'movie'}
                      />
                      {item.note && (
                        <p className='mt-1 line-clamp-2 text-xs text-gray-500 dark:text-gray-400'>
                          {item.note}
                        </p>
                      )}
                    </div>
                  );
                })}
            {!loading && visibleTitles.length === 0 && (
              <div className='col-span-full py-8 text-center text-gray-500'>
                <p>没有找到匹配的影片</p>
                {query.trim() ? (
                  <p className='mt-2 text-xs'>
                    可尝试更短的片名、切换分类，或改用「全部」类型后再搜索
                  </p>
                ) : null}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
