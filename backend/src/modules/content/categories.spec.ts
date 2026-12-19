import { classifyContent, subcategories } from './categories';
describe('editorial rubrics', () => {
  it.each([
    ['Новая выставка', 'museum', 'visit'],
    ['Кошерная столовая', 'kosher', 'visit'],
    ['Экскурсия по синагоге', 'excursions', 'visit'],
    ['Память о Хрустальной ночи', 'history', 'visit'],
    ['Встречаем Йом-Кипур', 'holidays', 'community'],
    ['Понедельник: миньян', 'prayer', 'community'],
    ['Энерджу и Яхад', 'programs', 'community'],
    ['Помощь пожилым', 'charity', 'community'],
  ])('%s belongs to its department', (title, subcategory, category) => {
    const actual = classifyContent(title);
    expect(actual).toEqual({ category, subcategory });
    expect(subcategories(category)).toContain(subcategory);
  });
  it('does not reclassify a museum headline because its article mentions a holiday', () =>
    expect(classifyContent('Выставка в музее', 'Ханука')).toEqual({
      category: 'visit',
      subcategory: 'museum',
    }));
});
