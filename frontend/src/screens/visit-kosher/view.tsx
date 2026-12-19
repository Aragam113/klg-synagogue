import { SITE } from '@/config/site';
import { useLang } from '@/i18n/use-lang';
import { RelatedNews } from '@/screens/news/related-news';
import { GHOST_WORDS as GW } from '@/ui/judaica';

import {
  Band,
  ContactLine,
  Facts,
  PageHero,
  Paras,
  SectionPage,
  SourceNotes,
} from '../visit-shared/ui';

import type { KosherViewProps } from './model';

export const KosherView = (p: KosherViewProps) => {
  const { t, lang } = useLang('sections');
  const k = p.content;
  return (
    <SectionPage titleKey="kosher">
      <PageHero
        hero={k.hero}
        photo="dining"
        ghost={[GW.kasher, GW.shabbat, GW.kehila, GW.chesed, GW.shalom]}
        quiet
      >
        <Facts
          rows={[
            [t('days.sunThu'), p.hours.sunThu],
            [t('days.fri'), p.hours.fri],
            [t('days.sat'), t('days.closed')],
          ]}
        />
        <ContactLine name={SITE.people.mira.value[lang]} fact={p.phone} />
      </PageHero>
      <Band tone="cream" title={k.about.title}>
        <Paras items={k.about.paragraphs} />
      </Band>
      <Band tone="deep" pattern title={k.groups.title}>
        <div className="sx-prose">
          <Paras items={k.groups.paragraphs} />
          <ContactLine name={SITE.people.mira.value[lang]} fact={p.phone} />
        </div>
        <SourceNotes urls={[p.hoursSrc, p.phone.src, ...p.aboutSrcs]} />
      </Band>
      <RelatedNews category="visit" subcategory="kosher" />
    </SectionPage>
  );
};
