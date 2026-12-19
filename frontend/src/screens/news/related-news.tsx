import { useLang } from '@/i18n/use-lang';
import { NewsCard } from '@/screens/events/cards';
import { Band } from '@/screens/visit-shared/ui';
import { asApiError } from '@/store';
import { useGetNewsQuery } from '@/store/api/content';
import { Button, ErrorBox, Text } from '@/ui/kit';
import '@/screens/events/styles';

export const RelatedNews = ({
  category,
  subcategory,
}: {
  category: string;
  subcategory?: string;
}) => {
  const { lang, t } = useLang('sections');
  const q = useGetNewsQuery({ lang, category, subcategory, limit: 3 });
  return (
    <Band tone="cream" title={t('relatedNews')}>
      <ErrorBox error={q.error ? (asApiError(q.error) ?? null) : null} onRetry={q.refetch} />
      {q.isLoading ? (
        <div aria-busy className="cnt-loading" />
      ) : (
        <div className="cnt-grid">
          {q.data?.items.map((item) => (
            <NewsCard key={item.id} item={item} />
          ))}
        </div>
      )}
      {q.data && !q.data.items.length ? <Text>{t('content:news.empty')}</Text> : null}
      <div className="btns">
        <Button
          href={'/news?category=' + category + (subcategory ? '&subcategory=' + subcategory : '')}
          variant="ghost"
          arrow
        >
          {t('content:news.back')}
        </Button>
      </div>
    </Band>
  );
};
