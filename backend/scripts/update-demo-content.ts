/** Refresh rubrics, calendar and dated demo examples; preserve supporters and forms. */
import { promises as fs } from 'fs';
import * as path from 'path';
import { CalendarService } from '../src/modules/calendar/calendar.service';
import { ChabadDay } from '../src/modules/calendar/chabad/chabad-zmanim.parser';
import { classifyContent } from '../src/modules/content/categories';
import { demoPlan } from '../src/shared/database/seeds/demo-mock.data';
async function main() {
  const dest = path.resolve(__dirname, '../../frontend/public/demo-data');
  const now = new Date();
  const plan = demoPlan(now);
  const maps = new Map<string, { category: string; subcategory: string }>();
  for (const name of ['news', 'events', 'events-past'])
    for (const row of JSON.parse(
      await fs.readFile(path.join(dest, 'ru', name + '.json'), 'utf8')
    ))
      maps.set(
        row.id,
        classifyContent(
          row.title,
          row.body ?? row.description ?? row.lead ?? ''
        )
      );
  let cached: Record<string, { day: ChabadDay }> = {};
  try {
    cached = JSON.parse(
      await fs.readFile(
        path.resolve(__dirname, '../.cache/chabad-zmanim.json'),
        'utf8'
      )
    );
  } catch {
    /* Offline local calculation remains explicitly marked. */
  }
  const empty = { shacharit: null, mincha: null, maariv: null };
  const minyan = { ...empty, shacharit: '09:00' };
  const template = {
    id: 1,
    weekday: empty,
    friday: { ...empty, maariv: '19:00' },
    shabbat: { ...empty, shacharit: '10:00' },
    days: { mon: minyan, thu: minyan },
  };
  const calendar = new CalendarService(
    { findOneBy: async () => template } as never,
    { find: async () => [] } as never,
    {
      getDays: async (dates: string[]) =>
        new Map(dates.filter((d) => cached[d]).map((d) => [d, cached[d].day])),
    } as never
  );
  for (const lang of ['ru', 'en', 'he'] as const) {
    const dir = path.join(dest, lang);
    // Existing IDs, licensed cover images and photo credits stay intact. These are labelled examples.
    const events = JSON.parse(
      await fs.readFile(path.join(dir, 'events.json'), 'utf8')
    );
    const past = JSON.parse(
      await fs.readFile(path.join(dir, 'events-past.json'), 'utf8')
    );
    const allEvents = [
      ...new Map([...events, ...past].map((e: any) => [e.id, e])).values(),
    ] as any[];
    for (const row of allEvents) {
      const example = plan.events.find((e) => e.slug === row.slug);
      if (!example) continue;
      const credit = row.description
        .split('\n\n')
        .find((part: string) => part.includes('commons.wikimedia.org'));
      Object.assign(row, {
        title: example.title[lang],
        description:
          example.description[lang] + (credit ? '\n\n' + credit : ''),
        place: example.place[lang],
        startsAt: example.startsAt.toISOString(),
        endsAt: example.endsAt.toISOString(),
        priceTiers: example.priceTiers,
        isPaid: example.isPaid,
        capacity: example.capacity,
        priceNow: example.isPaid
          ? (example.priceTiers[0]?.priceRub ?? null)
          : null,
        priceTierIndex: example.isPaid ? 0 : null,
        ...classifyContent(example.title.ru, example.description.ru),
      });
      maps.set(row.id, {
        category: row.category,
        subcategory: row.subcategory,
      });
      await fs.writeFile(
        path.join(dir, 'events', row.slug + '.json'),
        JSON.stringify(row)
      );
    }
    const isFuture = (e: any) =>
      Date.parse(e.endsAt ?? e.startsAt) >= now.getTime();
    await fs.writeFile(
      path.join(dir, 'events.json'),
      JSON.stringify(
        allEvents
          .filter(isFuture)
          .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))
      )
    );
    await fs.writeFile(
      path.join(dir, 'events-past.json'),
      JSON.stringify(
        allEvents
          .filter((e) => !isFuture(e))
          .sort((a, b) => Date.parse(b.startsAt) - Date.parse(a.startsAt))
      )
    );
    const fundFile = path.join(dir, 'fundraisers.json');
    const funds = JSON.parse(await fs.readFile(fundFile, 'utf8'));
    for (const row of funds) {
      const example = plan.fundraisers.find((f) => f.slug === row.slug);
      if (!example) continue;
      row.endsAt = example.endsAt?.toISOString() ?? null;
      row.status = example.status;
      await fs.writeFile(
        path.join(dir, 'fundraisers', row.slug + '.json'),
        JSON.stringify(row)
      );
    }
    await fs.writeFile(fundFile, JSON.stringify(funds));
    for (const name of ['news', 'events', 'events-past']) {
      const file = path.join(dir, name + '.json');
      const rows = JSON.parse(await fs.readFile(file, 'utf8'));
      await fs.writeFile(
        file,
        JSON.stringify(rows.map((r: any) => ({ ...r, ...maps.get(r.id) })))
      );
    }
    for (const kind of ['news', 'events'])
      for (const name of await fs.readdir(path.join(dir, kind))) {
        const file = path.join(dir, kind, name);
        const row = JSON.parse(await fs.readFile(file, 'utf8'));
        await fs.writeFile(
          file,
          JSON.stringify({ ...row, ...maps.get(row.id) })
        );
      }
    const file = path.join(dir, 'days.json');
    const old = JSON.parse(await fs.readFile(file, 'utf8'));
    const days = await calendar.getDays(
      old[0].date,
      old[old.length - 1].date,
      lang
    );
    await fs.writeFile(file, JSON.stringify(days));
    console.log(
      lang + ': ' + maps.size + ' rubrics; ' + days.length + ' calendar days'
    );
  }
  const metaFile = path.join(dest, 'meta.json');
  const meta = JSON.parse(await fs.readFile(metaFile, 'utf8'));
  await fs.writeFile(
    metaFile,
    JSON.stringify({ ...meta, demoUpdatedAt: now.toISOString() }, null, 2) +
      '\n'
  );
}
void main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
