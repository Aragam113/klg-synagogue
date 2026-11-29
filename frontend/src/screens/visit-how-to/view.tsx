import { useLang } from '@/i18n/use-lang';
import { GHOST_WORDS as GW } from '@/ui/judaica';
import { Button, Link, Placeholder } from '@/ui/kit';

import { Band, Facts, PageHero, Paras, SectionPage, SourceLink } from '../visit-shared/ui';

import type { HowToViewProps } from './model';

export const HowToView = (p: HowToViewProps) => {
  const { t } = useLang('sections');
  const h = p.content;
  return (
    <SectionPage titleKey="howTo">
      <PageHero
        hero={h.hero}
        mediaFirst
        media={
          <div className="sx-map">
            <iframe title={t('mapTitle')} src={p.maps.osmEmbed} className="sx-map__frame" />
          </div>
        }
        ghost={[GW.shalom, GW.bruchim, GW.beitKnesset, GW.yerushalayim, GW.kehila]}
      >
        <p className="sx-addr">
          {p.address} <SourceLink href={p.addressSrc} />
        </p>
        <div className="btns sx-map__btns">
          <Button variant="gold" href={p.maps.yandex} arrow>
            {t('yandex')}
          </Button>
          <Button variant="ghost" href={p.maps.google}>
            {t('google')}
          </Button>
          <Link href={p.maps.osm} className="sx-src">
            {t('osm')}
          </Link>
        </div>
      </PageHero>
      <Band tone="cream" title={t('faq')}>
        <div className="sx-faq">
          <details>
            <summary>{t('transport')}</summary>
            <Facts
              rows={[
                [t('stop'), p.transport.stop],
                [t('bus'), p.transport.bus],
                [t('tram'), p.transport.tram],
                [t('minibus'), p.transport.minibus],
                [t('parking'), <Placeholder key="p">{t('ph.parking')}</Placeholder>],
              ]}
            />
            <SourceLink href={p.transportSrc} />
          </details>
          <details>
            <summary>{h.landmarks.title}</summary>
            <Paras items={h.landmarks.paragraphs} />
            <SourceLink href={p.landmarksSrc} />
          </details>
          <details>
            <summary>{h.accessibility.title}</summary>
            <Paras items={h.accessibility.paragraphs} />
            <SourceLink href={p.accessibilitySrc} />
          </details>
        </div>
      </Band>
    </SectionPage>
  );
};
