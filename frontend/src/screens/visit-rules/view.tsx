import { GHOST_WORDS as GW } from '@/ui/judaica';
import { Text } from '@/ui/kit';
import { Reveal } from '@/ui/motion';

import { num } from '../visit-shared/model';
import { Band, PageHero, SectionPage } from '../visit-shared/ui';

import type { RulesViewProps } from './model';

export const RulesView = ({ content: r }: RulesViewProps) => {
  return (
    <SectionPage titleKey="rules">
      <PageHero
        hero={r.hero}
        photo="domeSky"
        ghost={[GW.shabbat, GW.beitKnesset, GW.tfila, GW.shalom, GW.emuna, GW.torah]}
      />
      <Band tone="cream">
        <div className="sx-list">
          {r.items.map((it, i) => (
            <Reveal key={it.title} delay={i * 0.06} className="sx-list__item">
              <span className="sx-card__num">{num(i)}</span>
              <h2 className="sx-h">{it.title}</h2>
              <Text>{it.text}</Text>
            </Reveal>
          ))}
        </div>
      </Band>
    </SectionPage>
  );
};
