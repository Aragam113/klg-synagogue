import { MigrationInterface, QueryRunner } from 'typeorm';

export class CommunityRevisions1790000013000 implements MigrationInterface {
  name = 'CommunityRevisions1790000013000';
  async up(q: QueryRunner): Promise<void> {
    await q.query(
      'ALTER TABLE payments ADD COLUMN publish_name boolean NOT NULL DEFAULT false'
    );
    await q.query(
      'ALTER TABLE news ADD COLUMN pinned boolean NOT NULL DEFAULT false'
    );
    // Replace only the former seeded number; preserve custom editorial settings.
    await q.query(
      'UPDATE site_settings SET value = $1::jsonb WHERE key = $2 AND value = $3::jsonb',
      [
        JSON.stringify(['+7 906 238-18-30']),
        'header_phones',
        JSON.stringify(['+7 (4012) 46-43-45']),
      ]
    );
    for (const [title, previous, current] of [
      ['Кошерная столовая', '+7 (909) 777-12-17', '+7 981 457-94-17'],
      ['Экскурсионный отдел', '+7 909 791-81-78', '+7 906 238-18-30'],
    ]) {
      await q.query(
        "UPDATE departments SET phones = $1::text[] WHERE title->>'ru' = $2 AND phones = $3::text[]",
        [[current], title, [previous]]
      );
    }
  }
  async down(q: QueryRunner): Promise<void> {
    await q.query('ALTER TABLE news DROP COLUMN pinned');
    await q.query('ALTER TABLE payments DROP COLUMN publish_name');
  }
}
