import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef } from 'react';

import { useLang } from '@/i18n/use-lang';
import { usePageCursor, useFeedItems } from '@/screens/events/use-feed';
import { asApiError } from '@/store';
import { useGetEventsQuery, useGetNewsQuery } from '@/store/api/content';

import { matchesCategory, NEWS_CATEGORIES, subcategories } from './categories';
import { NEWS_PAGE_SIZE, NEWS_PAGES_KEY, pagesParam } from './model';
import { NewsView } from './view';

export const NewsScreen = () => {
  const { lang } = useLang('content');
  const params = useLocalSearchParams<{
    pages?: string;
    from?: string;
    type?: string;
    category?: string;
    subcategory?: string;
    period?: string;
  }>();
  const type = ['news', 'events'].includes(String(params.type)) ? String(params.type) : 'all';
  const category = NEWS_CATEGORIES.includes(params.category as 'community')
    ? String(params.category)
    : '';
  const subcategory = subcategories(category).includes(String(params.subcategory))
    ? String(params.subcategory)
    : '';
  const period = params.period === 'past' ? 'past' : 'upcoming';
  const reset = [lang, type, category, subcategory, period].join('|');
  const { page, next } = usePageCursor(reset);
  const q = useGetNewsQuery({
    lang,
    page,
    limit: NEWS_PAGE_SIZE,
    kind: type === 'news' ? 'news' : type === 'events' ? 'announcement' : undefined,
    category: category || undefined,
    subcategory: subcategory || undefined,
  });
  const events = useGetEventsQuery(
    {
      lang,
      limit: 50,
      past: period === 'past',
      category: category || undefined,
      subcategory: subcategory || undefined,
    },
    { skip: type === 'news' }
  );
  const items = useFeedItems(q.currentData, reset);
  const target = pagesParam(params.pages);
  const scrolled = useRef(false);
  useEffect(() => {
    if (
      q.currentData &&
      !q.isFetching &&
      q.currentData.page === page &&
      page < target &&
      q.currentData.hasMore
    )
      next();
  }, [q.currentData, q.isFetching, page, target, next]);
  useEffect(() => {
    try {
      sessionStorage.setItem(NEWS_PAGES_KEY, String(page));
    } catch {
      /* private mode */
    }
  }, [page]);
  useEffect(() => {
    if (
      typeof params.from !== 'string' ||
      scrolled.current ||
      !items.some((n) => n.slug === params.from)
    )
      return;
    scrolled.current = true;
    requestAnimationFrame(() =>
      document
        .querySelector('[data-slug="' + CSS.escape(params.from as string) + '"]')
        ?.scrollIntoView({ block: 'center' })
    );
  }, [params.from, items]);
  const change = (key: string, value: string) => {
    router.setParams({
      [key]: value,
      pages: '1',
      from: '',
      ...(key === 'category' ? { subcategory: '' } : {}),
    });
  };
  return (
    <NewsView
      items={items}
      events={(type === 'news' ? [] : (events.currentData?.items ?? [])).filter((e) =>
        matchesCategory(e, category, subcategory)
      )}
      loading={q.isFetching || (type !== 'news' && events.isFetching)}
      fetching={q.isFetching}
      hasMore={!!q.currentData?.hasMore}
      onMore={next}
      error={q.error ? (asApiError(q.error) ?? null) : null}
      onRetry={q.refetch}
      eventsError={events.error ? (asApiError(events.error) ?? null) : null}
      onEventsRetry={events.refetch}
      filters={{ type, category, subcategory, period }}
      onFilter={change}
      onReset={() =>
        router.setParams({
          type: '',
          category: '',
          subcategory: '',
          period: '',
          pages: '1',
          from: '',
        })
      }
    />
  );
};
