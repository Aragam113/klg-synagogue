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
      for (const route of ['', 'donate', 'visit', 'history', 'visit/kosher']) {
        const label = (route || 'home') + ' / ' + lang + ' / ' + width;
        await page.goto(BASE + route + '?lang=' + lang, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('.hdr');
        await page.waitForFunction((l) => document.documentElement.lang === l && document.querySelector('h1'), {}, lang);
        await page.evaluate(() => document.fonts.ready);
        const layout = await page.evaluate(() => ({
          overflow: document.documentElement.scrollWidth > innerWidth + 1,
          quietWords: document.querySelectorAll('.sx-hero--quiet .gf, .sx-hero--quiet .sx-watermark').length,
        }));
        assert.equal(layout.overflow, false, label + ': horizontal overflow');
        assert.equal(layout.quietWords, 0, label + ': words behind the reading area');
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
            thumbs: [...document.querySelectorAll('.sx-timeline__photo')].map((el) => ({ w: el.clientWidth, h: el.clientHeight })),
            arch: (() => { const el = document.querySelector('#opening .arch'); return el.clientHeight / el.clientWidth; })(),
            missingAnchors: [...document.querySelectorAll('.sx-toc a')].filter((a) => !document.querySelector(a.getAttribute('href'))).length,
          }));
          assert.equal(history.thumbs.length, 3, label + ': illustrated milestones');
          assert.ok(history.thumbs.every((el) => el.w <= 132 && el.h <= 100), label + ': oversized timeline pictures');
          assert.ok(history.arch > 1.25, label + ': consistent portrait arch');
          assert.equal(history.missingAnchors, 0, label + ': chapter navigation');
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
          const donation = await page.evaluate(() => {
            const intro = document.querySelector('.don-intro');
            const title = intro.querySelector('h1').getBoundingClientRect();
            const lead = intro.querySelector('.lead').getBoundingClientRect();
            const photo = intro.querySelector('.don-photo').getBoundingClientRect();
            const targets = intro.querySelector('.don-target').getBoundingClientRect();
            const patrons = intro.querySelector('.don-supporters').getBoundingClientRect();
            return { separated: title.bottom <= lead.top && lead.bottom <= photo.top && photo.bottom <= targets.top && targets.bottom <= patrons.top, zeroCounter: document.querySelector('[data-supporters-count="0"]') !== null };
          });
          assert.equal(donation.separated, true, label + ': donation content overlaps');
          assert.equal(donation.zeroCounter, false, label + ': empty counter badge');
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
        checked++;
      }
    }
  }
  assert.deepEqual(errors, [], 'browser exceptions');
  console.log('Layout smoke passed: ' + checked + ' responsive page/language combinations, gallery and timeline viewers.');
} finally {
  await browser.close();
}
