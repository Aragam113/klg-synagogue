import { useLang } from '@/i18n/use-lang';
import { formatRub } from '@/screens/events/content-model';
import type { Supporter } from '@/store/api/payments';
import { DemoBadge, Link, Title } from '@/ui/kit';

export const Supporters = ({
  items,
  loading,
  failed,
  onRetry,
}: {
  items: Supporter[];
  loading?: boolean;
  failed?: boolean;
  onRetry?: () => void;
}) => {
  const { t, lang } = useLang('payments');
  if (!loading && !failed && !items.length)
    return <p className="don-supporters-empty">{t('donate.patronsEmpty')}</p>;
  const hasExamples = items.some((p) => p.id.startsWith('demo-'));
  return (
    <section className="don-supporters" aria-label={t('donate.patrons')}>
      <div className="don-supporters__head">
        <Title as="h2" size="sm" text={t('donate.patrons')} />
        {hasExamples ? <DemoBadge slug="demo-supporters" /> : null}
      </div>
      {hasExamples ? <p className="don-supporters__note">{t('donate.patronsDemo')}</p> : null}
      <div
        className="don-supporters__scroll"
        data-lenis-prevent
        tabIndex={0}
        role="region"
        aria-label={t('donate.patrons')}
      >
        {loading ? (
          <p role="status">{t('donate.loading')}</p>
        ) : failed ? (
          <p role="alert">
            {t('donate.loadFailed')}{' '}
            <button type="button" onClick={onRetry}>
              {t('donate.retry')}
            </button>
          </p>
        ) : items.length ? (
          <ul>
            {items.map((p) => (
              <li key={p.id}>
                <div>
                  <strong>{p.anonymous || !p.name ? t('donate.anonymous') : p.name}</strong>
                  <b>{formatRub(p.amountRub, lang)}</b>
                </div>
                {p.text ? <p>{p.text}</p> : null}
                {p.fundraiser ? (
                  <Link href={'/fundraisers/' + p.fundraiser.slug}>{p.fundraiser.title}</Link>
                ) : (
                  <small>{t('donate.commonFund')}</small>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p>{t('donate.patronsEmpty')}</p>
        )}
      </div>
    </section>
  );
};
