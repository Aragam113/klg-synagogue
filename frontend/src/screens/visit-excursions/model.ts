import { type Fact, SITE } from '@/config/site';
import type { SectionsContent } from '@/content';
import { formatRub } from '@/screens/events/content-model';

/** /visit/excursions — виды, цены, правила, запись. */
export interface ExcursionsViewProps {
  content: SectionsContent['visit']['excursions'];
  prices: { standard: string; reduced: string; walking: string };
  priceSrcs: string[];
  phone: Fact<string>;
  nearby: SectionsContent['visit']['howTo']['nearby'];
  times: string;
}

export const excursionsModel = (c: SectionsContent, lang: string): ExcursionsViewProps => {
  const P = SITE.prices;
  const rub = (n: number) => formatRub(n, lang);
  return {
    content: c.visit.excursions,
    nearby: c.visit.howTo.nearby.slice(2),
    times: SITE.hours.excursionSlots.value.join(' · '),
    prices: {
      standard: rub(P.excursion.value.standard),
      reduced: rub(P.excursion.value.reduced),
      walking: rub(P.walkingTour.value),
    },
    priceSrcs: [P.excursion.src],
    phone: SITE.phones.excursions,
  };
};
