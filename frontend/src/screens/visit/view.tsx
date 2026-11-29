import { SRC } from '@/config/site';
import { useLang } from '@/i18n/use-lang';
import { GHOST_WORDS as GW } from '@/ui/judaica';
import { Button } from '@/ui/kit';

import { Band, CardGrid, Figure, PageHero, QuoteBlock, SectionPage } from '../visit-shared/ui';

import type { VisitViewProps } from './model';

export const VisitView = ({ content, gallery }: VisitViewProps) => {
  const { t } = useLang('sections');
  return (
    <SectionPage titleKey="visit">
      <PageHero
        hero={content.hero}
        photo="nightRiver"
        watermark={t('brandWatermark')}
        ghost={[GW.bruchim, GW.shalom, GW.beitKnesset, GW.yerushalayim, GW.kehila, GW.shabbat]}
      >
        <div className="btns">
          <Button variant="gold" href="/visit/excursions" arrow>
            {t('page.excursions')}
          </Button>
          <Button variant="ghost" href="/visit/how-to-get">
            {t('page.howTo')}
          </Button>
          <Button variant="ghost" href="/visit/kosher">
            {t('page.kosher')}
          </Button>
          <Button variant="ghost" href="/schedule">
            {t('prayerSchedule')}
          </Button>
        </div>
      </PageHero>
      <Band tone="cream">
        <QuoteBlock quote={content.intro} />
        <CardGrid cards={content.cards} />
      </Band>
      <Band tone="ink" pattern>
        <div className="sx-gallery">
          {gallery.map((id) => (
            <Figure key={id} id={id} />
          ))}
        </div>
      </Band>
      <Band tone="cream" title={t('reviews')}>
        <div className="sx-reviews">
          <p>{t('reviewsText')}</p>
          <Button href={SRC.ym} arrow>
            {t('reviewLink')}
          </Button>
        </div>
      </Band>
    </SectionPage>
  );
};
