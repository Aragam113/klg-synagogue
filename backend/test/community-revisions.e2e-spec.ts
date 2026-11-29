import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { DataSource } from 'typeorm';
import { adminToken, createTestApp, resetDb } from './helpers';
import { CommunityRevisions1790000013000 } from '../src/shared/database/migrations/1790000013000-CommunityRevisions';

const API = '/api/v1';
const donor = {
  purpose: 'donation',
  amountRub: 500,
  anonymous: false,
  donorName: 'Test donor',
  email: 'private@example.com',
  phone: '+79000000000',
  comment: 'Private comment',
  consent: true,
};

describe('Community revisions (e2e)', () => {
  let app: INestApplication;
  let http: ReturnType<typeof request>;
  let db: DataSource;
  beforeAll(async () => {
    app = await createTestApp();
    http = request(app.getHttpServer());
    db = app.get(DataSource);
  });
  beforeEach(() => resetDb(app));
  afterAll(() => app.close());
  const pay = async (body: object) => {
    const p = (
      await http
        .post(API + '/payments')
        .send(body)
        .expect(201)
    ).body.data;
    await http
      .post(API + '/payments/fake/' + p.paymentId + '/pay')
      .query({ token: p.accessToken })
      .expect(200);
    return p;
  };
  it('migration updates only original contact values and preserves editorial changes', async () => {
    await db.query(
      'INSERT INTO departments (title, phones) VALUES (\'{"ru":"Кошерная столовая"}\', ARRAY[\'+7 (909) 777-12-17\']), (\'{"ru":"Экскурсионный отдел"}\', ARRAY[\'custom\'])'
    );
    await db.query(
      "INSERT INTO site_settings (key, value) VALUES ('header_phones', '[\"+7 (4012) 46-43-45\"]')"
    );
    const q = db.createQueryRunner();
    await q.connect();
    try {
      const migration = new CommunityRevisions1790000013000();
      await migration.down(q);
      await migration.up(q);
      expect(
        (
          await db.query(
            "SELECT phones FROM departments WHERE title->>'ru' = 'Кошерная столовая'"
          )
        )[0].phones
      ).toEqual(['+7 981 457-94-17']);
      expect(
        (
          await db.query(
            "SELECT phones FROM departments WHERE title->>'ru' = 'Экскурсионный отдел'"
          )
        )[0].phones
      ).toEqual(['custom']);
      expect(
        (
          await db.query(
            "SELECT value FROM site_settings WHERE key = 'header_phones'"
          )
        )[0].value
      ).toEqual(['+7 906 238-18-30']);
    } finally {
      await q.release();
    }
  });
  it('public list: only paid donations; explicit name consent; private data and unreviewed text stay private', async () => {
    const legacy = await pay({ ...donor, dedication: 'Not reviewed' });
    const named = await pay({
      ...donor,
      publishName: true,
      dedication: 'Approved dedication',
    });
    const anon = await pay({ ...donor, anonymous: true, publishName: true });
    await http
      .post(API + '/payments')
      .send(donor)
      .expect(201);
    await db.query(
      'UPDATE payments SET dedication_visible = true WHERE id = $1',
      [named.paymentId]
    );
    const rows = (await http.get(API + '/supporters?lang=en').expect(200)).body
      .data;
    expect(rows).toHaveLength(3);
    expect(
      rows.find((r: { id: string }) => r.id === legacy.paymentId)
    ).toMatchObject({ name: null, anonymous: true, text: null });
    expect(
      rows.find((r: { id: string }) => r.id === named.paymentId)
    ).toMatchObject({
      name: 'Test donor',
      anonymous: false,
      text: 'Approved dedication',
      amountRub: 500,
    });
    expect(
      rows.find((r: { id: string }) => r.id === anon.paymentId)
    ).toMatchObject({ name: null, anonymous: true });
    await db.query(
      'UPDATE payments SET dedication_visible = true WHERE id = $1',
      [legacy.paymentId]
    );
    const dedications = (await http.get(API + '/dedications').expect(200)).body
      .data;
    expect(
      dedications.find((r: { id: string }) => r.id === legacy.paymentId)
    ).toMatchObject({ name: null, anonymous: true });
    expect(
      dedications.find((r: { id: string }) => r.id === named.paymentId)
    ).toMatchObject({ name: 'Test donor', anonymous: false });
    expect(JSON.stringify(rows)).not.toMatch(
      /private@example|79000000000|Private comment|Not reviewed|accessToken|idempotency/
    );
  });
  it('fundraiser filter includes only that goal; main list includes targeted and general donations', async () => {
    await db.query(
      `INSERT INTO fundraisers (slug,title,body,goal_rub,status) VALUES ('roof','{"ru":"Крыша","en":"Roof"}','{"ru":"Text"}',10000,'active')`
    );
    const targeted = await pay({
      ...donor,
      fundraiserSlug: 'roof',
      publishName: true,
    });
    await pay(donor);
    const all = (await http.get(API + '/supporters').expect(200)).body.data;
    expect(all).toHaveLength(2);
    const filtered = (
      await http
        .get(API + '/supporters?fundraiserSlug=roof&lang=en&limit=1')
        .expect(200)
    ).body.data;
    expect(filtered).toEqual([
      expect.objectContaining({
        id: targeted.paymentId,
        fundraiser: { slug: 'roof', title: 'Roof' },
      }),
    ]);
    expect(
      (await http.get(API + '/supporters?fundraiserSlug=missing').expect(200))
        .body.data
    ).toEqual([]);
    await http.get(API + '/supporters?limit=101').expect(400);
  });
  it('dedication limit is enforced by API at 200 characters', async () => {
    await http
      .post(API + '/payments')
      .send({ ...donor, dedication: 'a'.repeat(200) })
      .expect(201);
    const r = await http
      .post(API + '/payments')
      .send({ ...donor, dedication: 'a'.repeat(201) })
      .expect(400);
    expect(r.body.fields.dedication).toBe('too_long');
  });
  it('pinned announcements lead a paginated feed; unpin restores chronology; drafts remain private', async () => {
    const auth = { Authorization: 'Bearer ' + (await adminToken(app)) };
    const make = async (
      slug: string,
      pinned: boolean,
      status: string,
      date: string
    ) =>
      (
        await http
          .post(API + '/admin/news')
          .set(auth)
          .send({
            slug,
            title: { ru: slug },
            body: { ru: 'Text' },
            kind: 'announcement',
            pinned,
            status,
            publishedAt: date,
          })
          .expect(201)
      ).body.data;
    const old = await make('older', true, 'published', '2026-01-01T10:00:00Z');
    await make('newer', false, 'published', '2026-11-29T10:00:00Z');
    await make('private-draft', true, 'draft', '2026-11-30T10:00:00Z');
    expect(
      (await http.get(API + '/news?limit=1').expect(200)).body.data.items[0]
    ).toMatchObject({ slug: 'older', pinned: true });
    expect(
      (await http.get(API + '/news?limit=1&page=2').expect(200)).body.data
        .items[0].slug
    ).toBe('newer');
    const detail = (await http.get(API + '/news/older').expect(200)).body.data;
    expect(detail.prev.slug).toBe('newer');
    await http
      .patch(API + '/admin/news/' + old.id)
      .set(auth)
      .send({ pinned: false })
      .expect(200);
    expect(
      (await http.get(API + '/news?limit=1').expect(200)).body.data.items[0]
        .slug
    ).toBe('newer');
  });
});
