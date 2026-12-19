import { useLang } from '@/i18n/use-lang';
import { Band, Figure, PageHero, SectionPage, SourceLink } from '@/screens/visit-shared/ui';
import { Button, Link, Text } from '@/ui/kit';

import { PLACES, REGIONAL } from './data';

export const JewishPlacesScreen = () => {
  const { lang, t } = useLang('sections');
  const index = { ru: 0, en: 1, he: 2 }[lang];
  return (
    <SectionPage titleKey="jewishPlaces">
      <PageHero
        hero={{
          eyebrow: t('page.visit'),
          title: t('page.jewishPlaces'),
          italic: '',
          lead: t('places.lead'),
        }}
        photo="orphanage2025"
        watermark={t('brandWatermark')}
      >
        <Button href="/visit/excursions/book" variant="gold" arrow>
          {t('book')}
        </Button>
      </PageHero>
      <Band title={t('places.route')}>
        <div className="places-grid">
          {PLACES.map((p, i) => (
            <article className="place-card" key={p.id} id={p.id}>
              {p.photo ? (
                <Figure id={p.photo} ratio="4 / 3" />
              ) : (
                <span className="place-card__number" aria-hidden>
                  {String(i + 1).padStart(2, '0')}
                </span>
              )}
              <div>
                <p className="eyebrow">{p[lang][1]}</p>
                <h2>{p[lang][0]}</h2>
                <Text>{p[lang][2]}</Text>
                <div className="btns">
                  {p.href ? <Link href={p.href}>{t('places.details')} →</Link> : null}
                  <SourceLink href={p.source} />
                </div>
              </div>
            </article>
          ))}
        </div>
      </Band>
      <Band tone="deep" pattern title={t('places.regional')}>
        <Text>{t('places.historical')}</Text>
        <div className="places-regional">
          {REGIONAL.map((row) => (
            <Link
              key={row[0]}
              href="https://jewsineastprussia.de/synagogues-in-east-prussia-a-z-2/"
            >
              {row[index]} ↗
            </Link>
          ))}
        </div>
        <Text>{t('places.routeHelp')}</Text>
        <Button href="/contacts" variant="light" arrow>
          {t('places.ask')}
        </Button>
      </Band>
    </SectionPage>
  );
};
