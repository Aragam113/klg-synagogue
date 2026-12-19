/** Responsive regression checks for the community's November 2026 layout corrections.
 * WEB_URL includes the demo base path, e.g. http://localhost:8231/klg-synagogue/.
 */
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';

const BASE = (process.env.WEB_URL ?? 'http://localhost:8231/klg-synagogue/').replace(/\/?$/, '/');
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--no-sandbox'],
});
const page = await browser.newPage();
await page.evaluateOnNewDocument(() => {
  localStorage.setItem('synagogue.preloaded', '1');
  localStorage.setItem('synagogue.cookieConsent', '1');
});
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
let checked = 0;
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
try {
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewport({ width, height: 900, deviceScaleFactor: 1 });
    for (const lang of ['ru', 'en', 'he']) {
      for (const route of ['', 'donate', 'visit', 'history', 'visit/kosher', 'events', 'community', 'visit/excursions', 'visit/jewish-places']) {
        const label = (route || 'home') + ' / ' + lang + ' / ' + width;
        await page.goto(BASE + route + '?lang=' + lang, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('.hdr');
        await page.waitForFunction((l) => document.documentElement.lang === l && document.querySelector('h1'), {}, lang);
        await page.evaluate(() => document.fonts.ready);
        await new Promise(resolve => setTimeout(resolve, 450));
        console.log(label);
        const layout = await page.evaluate(() => ({
          overflow: document.documentElement.scrollWidth > innerWidth + 1,
          quietWords: document.querySelectorAll('.sx-hero--quiet .gf-w').length,
        }));
        assert.equal(layout.overflow, false, label + ': horizontal overflow');
        if (['visit', 'history', 'visit/kosher'].includes(route)) assert.ok(layout.quietWords > 0, label + ': background lettering is preserved');
        const supportCaps = await page.$eval('.hdr__link--donate', el => getComputedStyle(el).textTransform);
        assert.equal(supportCaps, 'uppercase', label + ': support action matches navigation');
        if (route === 'community') {
          assert.equal(await page.$('.sx-hero__media'), null, label + ': foreground arch removed');
          assert.ok(await page.$('.community-photo-bg'), label + ': photo background kept');
        }
        if (route === 'visit/excursions' || route === 'visit/jewish-places') {
          assert.equal(await page.$$('.place-card').then(es => es.length), 10, label + ': complete shared catalogue');
          assert.equal(await page.$$('.places-regional > article').then(es => es.length), 8, label + ': regional history');
          assert.ok(await page.$$eval('.place-card', es => es.every(e => { const r=e.getBoundingClientRect();return r.left >= 0 && r.right <= innerWidth+1; })), label + ': cards fit screen');
          assert.ok(await page.$$eval('.place-card .sx-figure__frame', es => es.every(e => e.getBoundingClientRect().height <= 271)), label + ': bounded catalogue photos');
        }
        if (route === 'visit') {
          assert.equal(await page.$$eval('[data-visit-gallery] img', (images) => images.length), 6, label + ': more than three initial pictures');
          if ((width === 390 || width === 1440) && lang === 'ru') {
            await page.click('.sx-gallery-actions .btn');
            assert.equal(await page.$$eval('[data-visit-gallery] img', (images) => images.length), 12, label + ': complete gallery');
            await page.click('.sx-photo-open');
            await page.waitForSelector('.lbx');
            await page.waitForFunction(() => document.querySelector('.lbx__stage img')?.naturalWidth > 0);
            assert.match(await page.$eval('.lbx__count', (el) => el.textContent), /1\s*\/\s*12/, label + ': full collection in viewer');
            await page.keyboard.press('ArrowRight');
            assert.match(await page.$eval('.lbx__count', (el) => el.textContent), /2\s*\/\s*12/, label + ': viewer navigation');
            await page.keyboard.press('Escape');
            assert.equal(await page.$('.lbx'), null, label + ': viewer closes');
            assert.equal(await page.evaluate(() => document.activeElement?.classList.contains('sx-photo-open')), true, label + ': focus restored');
          }
        }
        if (route === 'history') {
          const history = await page.evaluate(() => ({
            choices: document.querySelectorAll('.sx-timeline__illustration').length,
            thumbs: [...document.querySelectorAll('.sx-timeline__photo')].filter(el => el.getBoundingClientRect().width > 0).map((el) => ({ w: el.clientWidth, h: el.clientHeight })),
            arch: (() => { const el = document.querySelector('#opening .arch'); return el.clientHeight / el.clientWidth; })(),
            missingAnchors: [...document.querySelectorAll('.sx-toc a')].filter((a) => !document.querySelector(a.getAttribute('href'))).length,
          }));
          assert.equal(history.choices, 3, label + ': illustrated milestones');
          assert.equal(history.thumbs.length, 3, label + ': photos stay at their milestones');
          assert.ok(history.thumbs.every((el) => el.w <= 320 && el.h <= 240), label + ': bounded archive photograph');
          assert.ok(history.arch > 1.25, label + ': consistent portrait arch');
          assert.equal(history.missingAnchors, 0, label + ': chapter navigation');
          if ((width === 390 || width === 1440) && lang === 'ru') {
            const visiblePhotos = await page.$$('.sx-timeline__photo');
            await visiblePhotos[1].click();
            await page.waitForSelector('.lbx');
            assert.match(await page.$eval('.lbx__count', el => el.textContent), /2\s*\/\s*3/, label + ': selected archive opens in viewer');
            await page.keyboard.press('Escape');
          }
          if (width === 390 && lang === 'he') {
            await page.click('.sx-timeline__photo');
            await page.waitForSelector('.lbx');
            await page.waitForFunction(() => document.querySelector('.lbx__stage img')?.naturalWidth > 0);
            await page.keyboard.press('ArrowLeft');
            assert.match(await page.$eval('.lbx__count', (el) => el.textContent), /2\s*\/\s*3/, label + ': RTL viewer navigation');
            await page.keyboard.press('Escape');
          }
        }
        if (route === 'donate') {
          await page.waitForSelector('[data-fundraisers] > a');
          await new Promise(resolve => setTimeout(resolve, 450));
          const donation = await page.evaluate(() => {
            const intro = document.querySelector('.don-intro');
            const title = intro.querySelector('h1').getBoundingClientRect();
            const lead = intro.querySelector('.lead').getBoundingClientRect();
            const photo = intro.querySelector('.don-photo').getBoundingClientRect();
            const targets = intro.querySelector('.don-intro__actions').getBoundingClientRect();
            const patrons = intro.querySelector('.don-supporters, .don-supporters-empty').getBoundingClientRect();
            return { separated: title.bottom <= targets.top && targets.bottom <= lead.top && lead.bottom <= photo.top && photo.bottom <= patrons.top, zeroCounter: document.querySelector('[data-supporters-count="0"]') !== null };
          });
          assert.equal(donation.separated, true, label + ': donation content overlaps');
          assert.equal(donation.zeroCounter, false, label + ': empty counter badge');
          assert.equal(await page.$('details.don-options'), null, label + ': dedication and comment are always open');
          const pathBefore = await page.evaluate(() => location.pathname);
          await page.click('a[href="#fundraisers"]');
          assert.equal(await page.evaluate(() => location.pathname), pathBefore, label + ': fundraising anchor stays on this page');
          await page.waitForFunction(() => {
            const title = document.querySelector('#fundraisers h2')?.getBoundingClientRect();
            const header = document.querySelector('.hdr').getBoundingClientRect();
            return title && title.top >= header.bottom && title.top < innerHeight * .65;
          }, { timeout: 5000 });
          assert.equal(await page.evaluate(() => location.hash), '#fundraisers', label + ': fundraising destination');
        }
        if (route === 'visit/kosher') {
          assert.equal(await page.$('.sx-hero .sx-src'), null, label + ': inline source clutter');
          const contact = await page.$eval('.sx-contact-line', (el) => {
            const name = el.querySelector('.sx-contact-line__name').getBoundingClientRect();
            const phone = el.querySelector('a[href^="tel:"]').getBoundingClientRect();
            return { overlap: Math.min(name.right, phone.right) > Math.max(name.left, phone.left) && Math.min(name.bottom, phone.bottom) > Math.max(name.top, phone.top), valid: el.querySelector('a').href.includes('+79814579417') };
          });
          assert.equal(contact.overlap, false, label + ': contact group overlaps');
          assert.equal(contact.valid, true, label + ': telephone link');
        }
        if (route === '' && width < 768) {
          const hero = await page.$eval('.home-hero__eyebrow', (el) => {
            const icon = el.querySelector('svg').getBoundingClientRect();
            const group = el.getBoundingClientRect();
            const cities = [...el.querySelectorAll('.home-hero__era')].map((e) => e.getBoundingClientRect());
            return { centred: Math.abs((icon.left + icon.width / 2) - (group.left + group.width / 2)) < 1, above: icon.bottom < cities[0].top, separate: cities[0].right <= cities[1].left || cities[1].right <= cities[0].left };
          });
          assert.equal(hero.centred && hero.above && hero.separate, true, label + ': mobile mark and city line');
        }
        if (route === 'events') {
          await page.waitForSelector('.news-tabs');
          assert.ok(await page.evaluate(() => location.pathname.replace(/\/$/,'').endsWith('/news') && new URLSearchParams(location.search).get('type') === 'events'), label + ': old afisha opens unified feed');
          assert.ok(await page.$('.cnt-head .hexpattern'), label + ': feed header keeps its pattern');
          const layout = await page.evaluate(() => ({
            gap: document.querySelector('.news-filters').getBoundingClientRect().top - document.querySelector('.news-tabs').getBoundingClientRect().bottom,
            tabs: document.querySelectorAll('.news-tabs button').length,
          }));
          assert.ok(layout.gap >= 12, label + ': filters separated from tabs');
          assert.equal(layout.tabs,3,label + ': all, news and events filters');
        }
        if (route === 'visit') {
          const backdrop = await page.evaluate(() => {
            const hero = document.querySelector('.sx-hero');
            const name = hero.querySelector('.sx-watermark');
            const anchor = hero.querySelector('.gf-anchor');
            return { name: name?.textContent, shalom: anchor?.textContent, separated: name && anchor && anchor.getBoundingClientRect().top > name.getBoundingClientRect().bottom, rows: hero.querySelector('.gf--margins') !== null };
          });
          assert.ok(backdrop.name, label + ': original synagogue name is restored');
          assert.equal(backdrop.shalom, 'שלום', label + ': original Shalom backdrop');
          assert.equal(backdrop.rows, false, label + ': free lettering instead of word rows');
          assert.equal(backdrop.separated, true, label + ': large background inscriptions have space between them');
        }
        checked++;
      }
    }
  }
  assert.deepEqual(errors, [], 'browser exceptions');
  console.log('Layout smoke passed: ' + checked + ' responsive page/language combinations, gallery and timeline viewers.');
} finally {
  await browser.close();
}
