import { SRC } from '@/config/site';
import { useLang } from '@/i18n/use-lang';
import { RelatedNews } from '@/screens/news/related-news';
import { GHOST_WORDS as GW } from '@/ui/judaica';
import { Button, Link } from '@/ui/kit';

import { PhotoGallery } from '../visit-shared/photo-gallery';
import { Band, CardGrid, PageHero, QuoteBlock, SectionPage } from '../visit-shared/ui';

import type { VisitViewProps } from './model';

export const VisitView = ({ content, gallery }: VisitViewProps) => {
  const { t } = useLang('sections');
  return (
    <SectionPage titleKey="visit">
      <PageHero
        hero={content.hero}
        photo="nightRiver"
        watermark={t('brandWatermark')}
        ghost={[GW.shalom, GW.bruchim, GW.beitKnesset, GW.yerushalayim, GW.kehila, GW.shabbat]}
        quiet
      >
        <div className="sx-visit-actions">
          <Button variant="gold" href="/visit/excursions/book" arrow>
            {t('book')}
          </Button>
          <Link href="/visit/how-to-get" className="sx-action-link">
            {t('page.howTo')} <span aria-hidden>↗</span>
          </Link>
        </div>
        <nav className="sx-visit-links" aria-label={t('visitPlan')}>
          <Link href="/schedule">
            {t('prayerSchedule')} <span aria-hidden>↗</span>
          </Link>
          <Link href="/visit/kosher">
            {t('page.kosher')} <span aria-hidden>↗</span>
          </Link>
          <Link href="/visit/museum">
            {t('page.museum')} <span aria-hidden>↗</span>
          </Link>
        </nav>
      </PageHero>
      <Band tone="cream">
        <QuoteBlock quote={content.intro} />
        <CardGrid cards={content.cards} />
      </Band>
      <Band tone="ink" title={t('visitGallery')}>
        <PhotoGallery ids={gallery} />
      </Band>
      <Band tone="cream" title={t('reviews')}>
        <div className="sx-reviews">
          <p>{t('reviewsText')}</p>
          <Button href={SRC.ym} arrow>
            {t('reviewLink')}
          </Button>
        </div>
      </Band>
      <RelatedNews category="visit" />
    </SectionPage>
  );
};
