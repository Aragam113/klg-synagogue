import type { SectionsContent } from '@/content';

/** /visit — хаб «Туристам». */
export interface VisitViewProps {
  content: Pick<SectionsContent['visit'], 'hero' | 'intro' | 'cards'>;
  /** Ключи PHOTOS для галереи внизу. */
  gallery: string[];
}

export const visitModel = (c: SectionsContent): VisitViewProps => ({
  content: { hero: c.visit.hero, intro: c.visit.intro, cards: c.visit.cards },
  gallery: [
    'hallAron2025',
    'hallRosette2025',
    'museum2025',
    'tourOfficial',
    'facade2019',
    'nightRiver',
    'prayer2026',
    'chanukah2025',
    'concert2024',
    'table2025',
    'torah2026',
    'fromWater',
  ],
});
