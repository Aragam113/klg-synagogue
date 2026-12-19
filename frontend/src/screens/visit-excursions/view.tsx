import { SITE } from '@/config/site';
import { useLang } from '@/i18n/use-lang';
import { RelatedNews } from '@/screens/news/related-news';
import { GHOST_WORDS as GW } from '@/ui/judaica';
import { Button, Text } from '@/ui/kit';
import { Reveal } from '@/ui/motion';

import { num } from '../visit-shared/model';
import {
  Band,
  ContactLine,
  Facts,
  Figure,
  PageHero,
  PhoneFact,
  SectionPage,
  SourceLink,
} from '../visit-shared/ui';

import type { ExcursionsViewProps } from './model';

export const ExcursionsView = ({
  content: e,
  prices,
  priceSrcs,
  phone,
  nearby,
  times,
}: ExcursionsViewProps) => {
  const { t, lang } = useLang('sections');
  return (
    <SectionPage titleKey="excursions">
      <PageHero
        hero={e.hero}
        photo="hallRosette2025"
        ghost={[GW.beitKnesset, GW.bruchim, GW.zachor, GW.yerushalayim, GW.kehila, GW.torah]}
      >
        <Facts
          rows={[
            [t('tourHours'), times],
            [t('standard'), prices.standard],
            [t('reduced'), prices.reduced],
          ]}
        />
        <p>{t('payOnSite')}</p>
        <ContactLine name={SITE.people.golda.value[lang]} fact={phone} />
        <div className="btns">
          <Button variant="gold" href="/visit/excursions/book" arrow>
            {t('book')}
          </Button>
        </div>
      </PageHero>
      <Band tone="cream" eyebrow={t('kinds')}>
        <div className="sx-list">
          {e.kinds.map((k, i) => (
            <Reveal key={k.title} delay={i * 0.06} className="sx-list__item">
              <span className="sx-card__num">{num(i)}</span>
              <h2 className="sx-h">{k.title}</h2>
              <Text>{k.text}</Text>
            </Reveal>
          ))}
        </div>
      </Band>
      <Band tone="deep" pattern eyebrow={t('prices')}>
        <div className="sx-cols">
          <Reveal className="sx-panel">
            <Facts
              rows={[
                [
                  t('standard'),
                  <span key="s" className="sx-num">
                    {prices.standard}
                  </span>,
                ],
                [
                  t('reduced'),
                  <span key="r" className="sx-num">
                    {prices.reduced}
                  </span>,
                ],
                [t('walking'), prices.walking],
              ]}
            />
            <p className="sx-alt">
              {priceSrcs.map((s, i) => (
                <span key={s}>
                  {i ? ' · ' : null}
                  <SourceLink href={s} />
                </span>
              ))}
            </p>
          </Reveal>
          <Reveal className="sx-panel" delay={0.08}>
            <h2 className="sx-h">{t('free')}</h2>
            <ul className="sx-ul">
              {e.free.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <h2 className="sx-h">{t('goodToKnow')}</h2>
            <ul className="sx-ul">
              {e.rules.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </Reveal>
          <Reveal className="sx-panel" delay={0.16}>
            <h2 className="sx-h">{t('excursionPhone')}</h2>
            <PhoneFact fact={phone} />
            <div className="btns">
              <Button variant="light" href="/visit/excursions/book" arrow>
                {t('book')}
              </Button>
            </div>
          </Reveal>
        </div>
      </Band>
      <Band tone="cream" title={t('nearby')}>
        <div className="sx-list">
          {nearby.map((n, i) => (
            <Reveal key={n.title} className="sx-list__item">
              <span className="sx-card__num">{num(i)}</span>
              <h2 className="sx-h">{n.title}</h2>
              <Text>{n.text}</Text>
            </Reveal>
          ))}
        </div>
        <div className="sx-gallery">
          <Figure id="orphanage2025" />
          <Figure id="tourOfficial" />
        </div>
      </Band>
      <RelatedNews category="visit" subcategory="excursions" />
    </SectionPage>
  );
};
