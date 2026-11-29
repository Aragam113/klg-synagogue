import { SITE } from '@/config/site';
import { useLang } from '@/i18n/use-lang';
import { GHOST_WORDS as GW } from '@/ui/judaica';

import {
  Band,
  Facts,
  PageHero,
  Paras,
  PhoneFact,
  SectionPage,
  SourceLink,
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
      >
        <Facts
          rows={[
            [t('days.sunThu'), p.hours.sunThu],
            [t('days.fri'), p.hours.fri],
            [t('days.sat'), t('days.closed')],
          ]}
        />
        <SourceLink href={p.hoursSrc} />
        <p>
          {SITE.people.mira.value[lang]} · <PhoneFact fact={p.phone} />
        </p>
      </PageHero>
      <Band tone="cream" title={k.about.title}>
        <Paras items={k.about.paragraphs} />
        <p className="sx-alt">
          {p.aboutSrcs.map((s, i) => (
            <span key={s}>
              {i ? ' · ' : null}
              <SourceLink href={s} />
            </span>
          ))}
        </p>
      </Band>
      <Band tone="deep" pattern title={k.groups.title}>
        <div className="sx-prose">
          <Paras items={k.groups.paragraphs} />
          <p>
            {SITE.people.mira.value[lang]} · <PhoneFact fact={p.phone} />
          </p>
        </div>
      </Band>
    </SectionPage>
  );
};
