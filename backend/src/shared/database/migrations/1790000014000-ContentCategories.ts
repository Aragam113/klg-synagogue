import { MigrationInterface, QueryRunner } from 'typeorm';

/** Editorial rubrics shared by news and events; classify existing Russian texts once. */
export class ContentCategories1790000014000 implements MigrationInterface {
  name = 'ContentCategories1790000014000';
  async up(q: QueryRunner): Promise<void> {
    for (const table of ['news', 'events']) {
      await q.query(
        `ALTER TABLE ${table} ADD COLUMN category varchar(30) NOT NULL DEFAULT 'community', ADD COLUMN subcategory varchar(30) NOT NULL DEFAULT 'general'`
      );
      const body = table === 'news' ? 'body' : 'description';
      await q.query(`UPDATE ${table} SET subcategory = CASE
        WHEN (title->>'ru') ~* '(музе|выставк|экспозиц)' THEN 'museum'
        WHEN (title->>'ru') ~* '(столов|кошер|питани)' THEN 'kosher'
        WHEN (title->>'ru') ~* '(экскурс|турист)' THEN 'excursions'
        WHEN (title->>'ru') ~* '(истори|хрустальн|памяти|марш жизни)' THEN 'history'
        WHEN concat(title->>'ru', ' ', ${body}->>'ru') ~* '(ханук|пурим|песах|рош.?ха.?шана|суккот|сукк[еау]|лулав|йом.?кипур|капарот|шавуот|симхат|лаг.?ба.?омер)' THEN 'holidays'
        WHEN (title->>'ru') ~* '(миньян|молитв|шаббат|суббот|свеч)' THEN 'prayer'
        WHEN (title->>'ru') ~* '(stars|старс|enerjew|энерджу|яхад|колель|берешит|урок|школ)' THEN 'programs'
        WHEN (title->>'ru') ~* '(помощ|благотвор|пожертв)' THEN 'charity'
        ELSE 'general' END`);
      await q.query(
        `UPDATE ${table} SET category = 'visit' WHERE subcategory IN ('museum','kosher','excursions','history')`
      );
    }
  }
  async down(q: QueryRunner): Promise<void> {
    for (const table of ['news', 'events'])
      await q.query(
        `ALTER TABLE ${table} DROP COLUMN subcategory, DROP COLUMN category`
      );
  }
}
