import { useLang } from '@/i18n/use-lang';
import { EventCard, NewsCard } from '@/screens/events/cards';
import '@/screens/events/styles';
import type { EventItem } from '@/store/api/content';
import type { ApiError } from '@/store/api/http';
import {
  Button,
  Container,
  Empty,
  ErrorBox,
  Eyebrow,
  Page,
  Section,
  Select,
  Title,
} from '@/ui/kit';
import { Reveal } from '@/ui/motion';

import { NEWS_CATEGORIES, subcategories } from './categories';
import type { NewsViewProps } from './model';

interface Props extends NewsViewProps {
  events: EventItem[];
  eventsError: ApiError | null;
  onEventsRetry: () => void;
  filters: { type: string; category: string; subcategory: string; period: string };
  onFilter: (key: string, value: string) => void;
  onReset: () => void;
}
export const NewsView = (p: Props) => {
  const { t } = useLang('content');
  const f = p.filters;
  return (
    <Page title={t('news.title')}>
      <Section tone="cream" pattern className="cnt-head">
        <Container>
          <Reveal>
            <Eyebrow>{t('news.eyebrow')}</Eyebrow>
            <Title
              as="h1"
              size="xl"
              text={t('news.title')}
              italicWord={t('news.italic')}
              stroke="reveal"
            />
            <p className="text">{t('news.feedLead')}</p>
          </Reveal>
        </Container>
      </Section>
      <Section tone="canvas">
        <Container>
          <nav className="news-tabs" aria-label={t('news.feedType')}>
            {['all', 'news', 'events'].map((type) => (
              <button
                type="button"
                className="sch-toggle"
                key={type}
                aria-pressed={f.type === type}
                onClick={() => p.onFilter('type', type)}
              >
                {t('news.types.' + type)}
              </button>
            ))}
          </nav>
          <div className="news-filters">
            <Select
              name="category"
              label={t('news.category')}
              value={f.category}
              onChange={(v) => p.onFilter('category', v)}
              options={[
                { value: '', label: t('news.allCategories') },
                ...NEWS_CATEGORIES.map((value) => ({
                  value,
                  label: t('news.categories.' + value),
                })),
              ]}
            />
            <Select
              name="subcategory"
              label={t('news.subcategory')}
              value={f.subcategory}
              onChange={(v) => p.onFilter('subcategory', v)}
              options={[
                { value: '', label: t('news.allSubcategories') },
                ...subcategories(f.category).map((value) => ({
                  value,
                  label: t('news.subcategories.' + value),
                })),
              ]}
            />
            {f.type === 'events' ? (
              <Select
                name="period"
                label={t('news.period')}
                value={f.period}
                onChange={(v) => p.onFilter('period', v)}
                options={['upcoming', 'past'].map((value) => ({
                  value,
                  label: t('news.' + value),
                }))}
              />
            ) : null}
            <Button variant="ghost" onPress={p.onReset}>
              {t('news.reset')}
            </Button>
          </div>
          <ErrorBox error={p.error} onRetry={p.onRetry} />
          {f.type !== 'news' ? <ErrorBox error={p.eventsError} onRetry={p.onEventsRetry} /> : null}
          {p.events.length ? (
            <section className="news-events" aria-label={t('news.upcoming')}>
              <Title as="h2" size="md" text={t('news.' + f.period)} />
              <div className="cnt-grid" data-testid="events-upcoming">
                {p.events.map((e) => (
                  <EventCard key={e.id} event={e} />
                ))}
              </div>
            </section>
          ) : null}
          {!p.loading && !p.error && !p.items.length && !p.events.length ? (
            <Empty title={t('news.empty')} text={t('news.emptyText')}>
              <Button variant="ghost" onPress={p.onReset}>
                {t('news.reset')}
              </Button>
            </Empty>
          ) : null}
          <div className="cnt-grid news-grid" data-testid="news-list">
            {p.items.map((item, i) => (
              <Reveal key={item.id} delay={(i % 3) * 0.06}>
                <div className="cnt-slot" data-slug={item.slug}>
                  <NewsCard item={item} />
                </div>
              </Reveal>
            ))}
          </div>
          {p.hasMore ? (
            <div className="cnt-loadmore">
              <Button variant="ghost" onPress={p.onMore} disabled={p.fetching}>
                {t('loadMore')}
              </Button>
            </div>
          ) : null}
        </Container>
      </Section>
    </Page>
  );
};
