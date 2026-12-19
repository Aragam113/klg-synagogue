export const NEWS_CATEGORIES = ['community', 'visit'] as const;
export const NEWS_SUBCATEGORIES = {
  community: ['general', 'prayer', 'holidays', 'programs', 'charity'],
  visit: ['museum', 'kosher', 'excursions', 'history'],
} as const;
export type NewsCategory = (typeof NEWS_CATEGORIES)[number];
export const subcategories = (category: string): readonly string[] =>
  NEWS_SUBCATEGORIES[category as NewsCategory] ?? [];

export interface Categorized {
  category?: string;
  subcategory?: string;
}
export const matchesCategory = (item: Categorized, category?: string, subcategory?: string) =>
  (!category || (item.category ?? 'community') === category) &&
  (!subcategory || item.subcategory === subcategory);
