/** Regression scenarios from the community review of 15 December 2026. */
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';
const BASE = (process.env.WEB_URL ?? 'http://localhost:8231/klg-synagogue/').replace(/\/?$/, '/');
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox'] });
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const errors = [];
try {
  for (const mobile of [false, true]) {
    const page = await browser.newPage();
    const label = mobile ? 'phone' : 'desktop';
    await page.setCacheEnabled(false);
    await page.setViewport({ width: mobile ? 390 : 1440, height: 1000, isMobile: mobile, hasTouch: mobile });
    page.on('pageerror', e => errors.push(label + ': ' + e.message));
    await page.evaluateOnNewDocument(() => { try { localStorage.setItem('synagogue.preloaded', '1'); localStorage.setItem('synagogue.cookieConsent', '1'); } catch { /* An initial blank document may not expose storage. */ } });
    const goto = async route => { await page.goto(BASE + route + (route.includes('?') ? '&' : '?') + 'lang=ru', { waitUntil: 'networkidle0' }); await page.waitForSelector('.hdr'); await page.evaluate(() => document.fonts.ready); await pause(450); };
    await goto('');
    assert.match(await page.$eval('.hdr', e => e.textContent), /ב/);
    assert.equal(await page.$('.hdr__nav a[href$="/schedule"]'), null);
    assert.equal(await page.$$eval('.home-hero .home-hero__actions a', els => els.length), 3);
    assert.ok(await page.$('.home-hero a[href$="/community"]'));
    assert.ok(await page.$('.home-hero a[href$="/schedule"]'));
    assert.equal(await page.$$eval('.home-visit__grid > a', els => els.length), 8);
    assert.equal(await page.$$eval('.home-head .title', els => els.every(e => !!e.closest('a'))), true);
    assert.equal(await page.$$eval('#today .cdl-card', els => els.length), 1);
    if (!mobile) {
      for (let i = 0; i < 4; i++) {
        await page.evaluate(i => { const el = document.querySelector('.home-community .pinned'); const h = el.querySelector('.pinned__sticky').offsetHeight; scrollTo(0, el.getBoundingClientRect().top + scrollY + (el.offsetHeight - h) * ((i + .5) / 4)); }, i);
        await page.waitForFunction(i => document.querySelector('.home-community .pinned').dataset.active === String(i), {}, i);
        await pause(250);
        const chapter = await page.evaluate(() => {
          const el = document.querySelector('.home-community .pinned__chapter[data-current="true"]');
          const link = el.querySelector('a'); const r = link.getBoundingClientRect();
          return { opacity: getComputedStyle(el).opacity, inert: el.inert, href: link.getAttribute('href'), hit: link.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)) };
        });
        assert.equal(chapter.opacity, '1', 'readable chapter ' + i);
        assert.equal(chapter.inert, false); assert.ok(chapter.hit, 'clickable chapter ' + i);
        if (i === 1) { assert.match(chapter.href, /type=events/); assert.match(chapter.href, /subcategory=holidays/); }
      }
    }
    // Same page with and without ?lang must share the reading position.
    if (mobile) {
      for (const selector of ['.home-hero', '#welcome']) {
        const buttons = await page.$$eval(selector + ' .home-hero__actions a', es => es.map(e => { const r = e.getBoundingClientRect(); return {x:r.x,width:r.width}; }));
        assert.equal(buttons.length, 3);
        assert.ok(buttons.every(r => Math.abs(r.x-buttons[0].x)<1 && Math.abs(r.width-buttons[0].width)<1), 'balanced phone buttons');
      }
    }
    assert.equal(await page.$eval('html', e => getComputedStyle(e).scrollbarWidth), 'none');
    const scrollSection = async (selector, tone) => {
      await page.evaluate(selector => { window.dispatchEvent(new WheelEvent('wheel')); const e = document.querySelector(selector); scrollTo(0,e.getBoundingClientRect().top + scrollY + 50); }, selector);
      await page.waitForFunction(tone => document.querySelector('.hdr').classList.contains('tone-'+tone), {}, tone);
    };
    await scrollSection('#welcome', 'deep');
    await scrollSection('.home-events', 'ink');
    await page.evaluate(() => { window.dispatchEvent(new WheelEvent('wheel')); scrollTo(0,1000); });
    await pause(450);
    const homePosition = await page.evaluate(() => scrollY);
    // Use real header links, including the phone menu.
    if (mobile) { await page.tap('.hdr__burger'); await page.waitForSelector('.mnav[data-open="true"]'); await pause(350); await page.click('.mnav__link[href$="/community"]'); }
    else await page.$eval('.hdr__nav a[href$="/community"]', e => e.click());
    await page.waitForSelector('.community-photo-bg'); await pause(450);
    await page.evaluate(() => { window.dispatchEvent(new WheelEvent('wheel')); scrollTo(0,550); }); await pause(450);
    const communityPosition = await page.evaluate(() => scrollY);
    await page.$eval('.hdr > .logo', e => e.click()); await page.waitForSelector('.home-hero'); await pause(700);
    assert.ok(Math.abs((await page.evaluate(() => scrollY))-homePosition)<8, label+': logo restores home without lang query');
    await page.goBack(); await page.waitForSelector('.community-photo-bg'); await pause(700);
    assert.ok(Math.abs((await page.evaluate(() => scrollY))-communityPosition)<8, label+': browser back restores community');
    // Re-selecting the current header page scrolls up without a navigation or history entry.
    const repeatHeaderLink = async (selector, menu = false) => {
      await page.evaluate(() => { window.dispatchEvent(new WheelEvent('wheel')); scrollTo(0, 550); });
      await pause(450);
      if (menu) { await page.tap('.hdr__burger'); await page.waitForSelector('.mnav[data-open="true"]'); await pause(350); }
      const before = await page.evaluate(() => ({ url: location.href, history: history.length }));
      await page.evaluate(() => {
        window.headerScrollSamples = [];
        window.headerScrollListener = () => window.headerScrollSamples.push(scrollY);
        addEventListener('scroll', window.headerScrollListener);
      });
      if (mobile) await page.tap(selector); else await page.click(selector);
      await page.waitForFunction(() => scrollY < 2);
      const after = await page.evaluate(() => {
        removeEventListener('scroll', window.headerScrollListener);
        return { url: location.href, history: history.length, smooth: window.headerScrollSamples.some(y => y > 2 && y < 540), unlocked: document.documentElement.style.overflow !== 'hidden' };
      });
      assert.equal(after.url, before.url, label + ': current header page keeps its URL');
      assert.equal(after.history, before.history, label + ': current header page adds no history');
      assert.ok(after.smooth, label + ': return to top is animated');
      assert.ok(after.unlocked, label + ': scrolling unlocked after closing the menu');
      if (menu) await page.waitForSelector('.mnav[data-open="false"]');
    };
    await repeatHeaderLink(mobile ? '.mnav__link[href$="/community"]' : '.hdr__nav a[href$="/community"]', mobile);
    await page.$eval('.hdr > .logo', e => e.click()); await page.waitForSelector('.home-hero'); await pause(450);
    await repeatHeaderLink('.hdr > .logo');
    await goto('community/');
    assert.match(await page.$eval('h1', e => e.textContent), /Еврейская община города Калининграда/);
    for (const route of ['programs', 'donate', 'ask-rabbi', 'schedule']) assert.ok(await page.$('.sx-hero a[href$="/' + route + '"]'), 'community action ' + route);
    assert.ok(await page.$('.community-photo-bg'));
    assert.match(await page.$eval('.sx-hero .gf', e => e.dataset.ghost), /^hero\|torah2026\|/, 'original community lettering pattern stays');
    assert.equal(await page.$('.sx-hero__media'), null, 'the foreground arch is completely removed');
    assert.ok(await page.$('.hdr__bh'), 'blessing persists on inner pages');
    await goto('news/?type=events');
    assert.equal(await page.$eval('h1', e => e.textContent), 'Что нового');
    assert.equal(await page.$$('select').then(e => e.length), 0);
    await page.waitForSelector('[data-testid="events-upcoming"] a');
    assert.ok(await page.$('.news-tabs button[aria-pressed="true"]'));
    const category = await page.$('input[name="category"] + button');
    await category.focus(); await page.keyboard.press('Enter');
    await page.waitForSelector('[role="listbox"]');
    await page.keyboard.press('End'); await page.keyboard.press('Enter');
    await page.waitForFunction(() => new URL(location.href).searchParams.get('category') === 'visit');
    assert.equal(await page.$eval('input[name="subcategory"]', e => e.value), '');
    const sub = await page.$('input[name="subcategory"] + button');
    if (mobile) { await sub.tap(); await page.waitForSelector('[role="listbox"]'); const options = await page.$$('[role="option"]'); await options[1].tap(); }
    else { await sub.focus(); await page.keyboard.press('Enter'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); }
    await page.waitForFunction(() => new URL(location.href).searchParams.get('subcategory') === 'museum');
    await page.$$eval('.news-filters button', es => es.find(e => e.textContent.includes('Сброс')).click());
    await page.waitForFunction(() => !document.querySelector('input[name="category"]').value);
    await goto('events/'); await page.waitForFunction(() => location.pathname.endsWith('/news') || location.pathname.endsWith('/news/'));
    assert.equal(new URL(page.url()).searchParams.get('type'), 'events');
    await goto('schedule/'); await page.waitForSelector('.sch-day');
    assert.equal(await page.$$eval('.sch-candles .cdl-card', els => els.length), 1);
    await page.$eval('.sch-candles button', e => e.click()); await page.waitForFunction(() => document.querySelectorAll('.sch-candles .cdl-card').length === 4);
    assert.equal(await page.$$eval('.sch-day:first-child .sch-zmanim > div', els => els.length), 11);
    const monThu = await page.evaluate(() => [...document.querySelectorAll('.sch-day')].filter(e => [1,4].includes(new Date(e.dataset.date + 'T12:00Z').getUTCDay())).map(e => e.querySelector('.sch-day__times').textContent));
    assert.ok(monThu.length > 0 && monThu.every(s => s.includes('09:00')));
    await page.$eval('[data-view="table"]', e => e.click()); await page.waitForSelector('.sch-table');
    await page.$$eval('.sch-controls button', es => es.find(e => e.textContent.includes('Сброс')).click()); await page.waitForSelector('.sch-list');
    await goto('programs/'); await page.waitForSelector('[data-testid="programs"] a');
    const links = await page.$$eval('[data-testid="programs"] a', es => es.map(e => e.href));
    assert.equal(links.length, 6);
    if (!mobile) for (const href of links) { await page.goto(href, {waitUntil:'networkidle0'}); await page.waitForSelector('[data-program-id]'); assert.ok(await page.$('.sx-facts')); }
    await goto('programs/');
    await page.evaluate(() => scrollTo(0, 500)); await pause(600);
    const before = await page.evaluate(() => scrollY);
    await page.$eval('[data-testid="programs"] a', e => e.click()); await page.waitForSelector('[data-program-id]');
    await page.goBack(); await page.waitForSelector('[data-testid="programs"] a'); await pause(900);
    assert.ok(Math.abs((await page.evaluate(() => scrollY)) - before) < 8, label + ': restore reading position');
    await goto('donate/'); await page.waitForSelector('.fundraiser-rail > a');
    const rail = await page.$eval('.fundraiser-rail', e => ({ count: e.children.length, width:e.clientWidth, content:e.scrollWidth, first:e.children[0].getBoundingClientRect().width, nextOpacity:getComputedStyle(e.children[1]).opacity }));
    assert.equal(rail.count, 3); assert.ok(rail.content >= rail.width); if (mobile) assert.ok(rail.content > rail.width); assert.equal(rail.nextOpacity, '1');
    if (mobile) { assert.ok(rail.first < rail.width * .87, 'next card peeks in'); await page.click('.don-mobile-cta'); await page.waitForFunction(() => document.querySelector('#donation-form').getBoundingClientRect().top < innerHeight * .4); }
    assert.ok(await page.$eval('input[name="donorName"]', e => !!(e.compareDocumentPosition(document.querySelector('input[name="amount"]')) & Node.DOCUMENT_POSITION_FOLLOWING)));
    assert.equal(await page.$eval('textarea[name="dedication"]', e => !!e.closest('details')), false);
    const fund = await page.$eval('.fundraiser-rail > a', e => e.href); await page.goto(fund,{waitUntil:'networkidle0'});
    await page.waitForSelector('.fund-intro');
    assert.ok(await page.$('a[href="#donation-form"]'));
    assert.ok(await page.$('.don-supporters'));
    if (mobile) assert.ok(await page.$eval('.fund-intro__photo', e => e.getBoundingClientRect().width < 100));
    await goto('visit/');
    assert.ok(await page.$('.sx-hero a[href$="/visit/how-to-get"]'));
    const secondary = await page.$$eval('.sx-visit-links a', es => es.map(e => e.getAttribute('href')));
    assert.deepEqual(secondary.map(e=>e.split('/').pop()), ['schedule','kosher','museum']);
    await goto('visit/excursions/');
    assert.equal(await page.$$('.places-grid--compact .place-card').then(e=>e.length), 10);
    assert.equal(await page.$$('.places-regional--compact article').then(e=>e.length), 8);
    assert.equal(await page.$$('.places-grid--compact img').then(e=>e.length), 0);
    assert.ok(await page.$eval('.places-grid--compact', e => e.getBoundingClientRect().right <= innerWidth));
    await goto('visit/jewish-places/'); assert.equal(await page.$$('.place-card').then(e=>e.length), 10);
    assert.equal(await page.$$('.places-regional > article').then(e=>e.length), 8);
    await page.evaluate(async () => { const imgs=[...document.querySelectorAll('.place-card img')]; imgs.forEach(img => { img.loading = 'eager'; }); await Promise.all(imgs.map(img => img.decode())); });
    await page.close(); console.log(label + ': December community scenarios passed');
  }
  assert.deepEqual(errors, []); console.log('December community regression passed.');
} finally { await browser.close(); }
