import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { adminToken, createTestApp, resetDb } from './helpers';

describe('Рубрики общей ленты (e2e)', () => {
  let app: INestApplication;
  let http: ReturnType<typeof request>;
  let auth: { Authorization: string };
  beforeAll(async () => {
    app = await createTestApp();
    http = request(app.getHttpServer());
    await resetDb(app);
    auth = { Authorization: `Bearer ${await adminToken(app)}` };
  });
  afterAll(async () => {
    await app.close();
  });

  it('поддерживает старые записи и отдельные рубрики новостей и событий', async () => {
    await http
      .post('/api/v1/admin/news')
      .set(auth)
      .send({
        title: { ru: 'Без рубрики' },
        body: { ru: 'Текст' },
        status: 'published',
      })
      .expect(201);
    const article = await http
      .post('/api/v1/admin/news')
      .set(auth)
      .send({
        title: { ru: 'В музее' },
        body: { ru: 'Текст' },
        status: 'published',
        category: 'visit',
        subcategory: 'museum',
      })
      .expect(201);
    expect(article.body.data).toMatchObject({
      category: 'visit',
      subcategory: 'museum',
    });
    const all = await http.get('/api/v1/news').expect(200);
    expect(all.body.data.total).toBe(2);
    const museums = await http
      .get('/api/v1/news?category=visit&subcategory=museum')
      .expect(200);
    expect(museums.body.data.items.map((row: any) => row.id)).toEqual([
      article.body.data.id,
    ]);
    const community = await http
      .get('/api/v1/news?category=community')
      .expect(200);
    expect(community.body.data.items[0]).toMatchObject({
      title: 'Без рубрики',
      category: 'community',
      subcategory: 'general',
    });
    const event = await http
      .post('/api/v1/admin/events')
      .set(auth)
      .send({
        title: { ru: 'Праздник' },
        description: { ru: 'Текст' },
        startsAt: new Date(Date.now() + 86400000).toISOString(),
        status: 'published',
        category: 'community',
        subcategory: 'holidays',
      })
      .expect(201);
    const holidays = await http
      .get('/api/v1/events?category=community&subcategory=holidays')
      .expect(200);
    expect(holidays.body.data.items.map((row: any) => row.id)).toEqual([
      event.body.data.id,
    ]);
    const unrelated = await http
      .get('/api/v1/events?category=visit&subcategory=museum')
      .expect(200);
    expect(unrelated.body.data.items).toEqual([]);
  });

  it('отклоняет чужую подрубрику и позволяет сменить раздел целиком', async () => {
    await http
      .post('/api/v1/admin/news')
      .set(auth)
      .send({
        title: { ru: 'Неверная рубрика' },
        body: { ru: 'Текст' },
        category: 'community',
        subcategory: 'museum',
      })
      .expect(400);
    const created = await http
      .post('/api/v1/admin/news')
      .set(auth)
      .send({
        title: { ru: 'Столовая' },
        body: { ru: 'Текст' },
        category: 'visit',
        subcategory: 'kosher',
      })
      .expect(201);
    const id = created.body.data.id;
    await http
      .patch('/api/v1/admin/news/' + id)
      .set(auth)
      .send({ category: 'community' })
      .expect(400);
    const changed = await http
      .patch('/api/v1/admin/news/' + id)
      .set(auth)
      .send({ category: 'community', subcategory: 'charity' })
      .expect(200);
    expect(changed.body.data).toMatchObject({
      category: 'community',
      subcategory: 'charity',
    });
    const event = await http
      .post('/api/v1/admin/events')
      .set(auth)
      .send({
        title: { ru: 'Музейная встреча' },
        description: { ru: 'Текст' },
        startsAt: new Date(Date.now() + 86400000).toISOString(),
        category: 'visit',
      })
      .expect(201);
    expect(event.body.data).toMatchObject({
      category: 'visit',
      subcategory: 'museum',
    });
    await http
      .patch('/api/v1/admin/events/' + event.body.data.id)
      .set(auth)
      .send({ subcategory: 'prayer' })
      .expect(400);
  });
});
