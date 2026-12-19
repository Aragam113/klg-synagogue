import { useLang } from '@/i18n/use-lang';
import { Band, PageHero, SectionPage } from '@/screens/visit-shared/ui';
import { Button, Text } from '@/ui/kit';

import { PlacesCollection, RegionalPlaces } from './collection';

export const JewishPlacesScreen = () => {
  const { t } = useLang('sections');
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
        <PlacesCollection />
      </Band>
      <Band tone="deep" pattern title={t('places.regional')}>
        <Text>{t('places.historical')}</Text>
        <RegionalPlaces />
        <Text>{t('places.routeHelp')}</Text>
        <Button href="/contacts" variant="light" arrow>
          {t('places.ask')}
        </Button>
      </Band>
    </SectionPage>
  );
};
