export const NEWS_CATEGORIES = ['community', 'visit'] as const;
export const NEWS_SUBCATEGORIES = {
  community: ['general', 'prayer', 'holidays', 'programs', 'charity'],
  visit: ['museum', 'kosher', 'excursions', 'history'],
} as const;
export type NewsCategory = (typeof NEWS_CATEGORIES)[number];
export const subcategories = (category: string): readonly string[] =>
  NEWS_SUBCATEGORIES[category as NewsCategory] ?? [];

/** A rubric has one parent, for imported and editor-created content alike. */
export function classifyContent(
  title: string,
  body = ''
): { category: string; subcategory: string } {
  const rules: [RegExp, string][] = [
    [/музе|выставк|экспозиц/i, 'museum'],
    [/столов|кошер|питани/i, 'kosher'],
    [/экскурс|турист/i, 'excursions'],
    [/истори|хрустальн|памяти|марш жизни/i, 'history'],
  ];
  let subcategory = rules.find(([re]) => re.test(title))?.[1];
  if (!subcategory)
    subcategory =
      /ханук|пурим|песах|рош.?ха.?шана|суккот|сукк[еау]|лулав|йом.?кипур|капарот|шавуот|симхат|лаг.?ба.?омер/i.test(
        title + ' ' + body
      )
        ? 'holidays'
        : /миньян|молитв|шаббат|суббот|свеч/i.test(title)
          ? 'prayer'
          : /stars|старс|enerjew|энерджу|яхад|колель|берешит|урок|школ/i.test(
                title
              )
            ? 'programs'
            : /помощ|благотвор|пожертв/i.test(title)
              ? 'charity'
              : 'general';
  return {
    category: NEWS_SUBCATEGORIES.visit.includes(subcategory as never)
      ? 'visit'
      : 'community',
    subcategory,
  };
}
