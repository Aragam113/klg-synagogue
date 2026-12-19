import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';
const BASE = (process.env.WEB_URL ?? 'http://localhost:8231/klg-synagogue/').replace(/\/?$/, '/');
const browser = await puppeteer.launch({
  executablePath:
    process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--no-sandbox'],
});
const failures = [];
const check = (condition, message) => {
  if (!condition) failures.push(message);
};
try {
  for (const mobile of [false, true]) {
    const page = await browser.newPage();
    const label = mobile ? 'phone' : 'desktop';
    await page.setViewport({
      width: mobile ? 390 : 1440,
      height: 900,
      isMobile: mobile,
      hasTouch: mobile,
    });
    await page.evaluateOnNewDocument(() => {
      localStorage.setItem('synagogue.preloaded', '1');
      localStorage.setItem('synagogue.cookieConsent', '1');
    });
    await page.goto(BASE + 'donate/?lang=ru', { waitUntil: 'networkidle0' });
    await page.waitForSelector('[data-fundraisers] > a');
    await new Promise(resolve => setTimeout(resolve, 450));
    check(
      await page.$eval(
        'textarea[name="dedication"]',
        (el) => !el.closest('details:not([open])') && el.getBoundingClientRect().height > 0
      ),
      label + ': dedication must be visible without expanding'
    );
    check(
      await page.$eval(
        'textarea[name="comment"]',
        (el) => !el.closest('details:not([open])') && el.getBoundingClientRect().height > 0
      ),
      label + ': comment must be visible without expanding'
    );
    await page.evaluate(() =>
      document.querySelector('a[href="#fundraisers"]').scrollIntoView({ block: 'center' })
    );
    await page.evaluate(
      () =>
        new Promise((resolve) => {
          let last = scrollY,
            n = 0;
          const tick = () => {
            n = last === scrollY ? n + 1 : 0;
            last = scrollY;
            if (n > 8) resolve();
            else requestAnimationFrame(tick);
          };
          tick();
        })
    );
    await page.evaluate(() => {
      window.__scrollSamples = [scrollY];
      window.addEventListener('scroll', () => window.__scrollSamples.push(scrollY));
    });
    await page.click('a[href="#fundraisers"]');
    await page.waitForFunction(() => {
      const r = document.querySelector('#fundraisers h2').getBoundingClientRect();
      return (
        r.top >= document.querySelector('.hdr').getBoundingClientRect().bottom &&
        r.top < innerHeight * 0.65
      );
    });
    await page.evaluate(() => new Promise(resolve => { let last = scrollY, stable = 0; const tick = () => { stable = Math.abs(scrollY-last) < .1 ? stable+1 : 0; last=scrollY; if(stable>10) resolve(); else requestAnimationFrame(tick); }; tick(); }));
    const scroll = await page.evaluate(() => ({
      samples: window.__scrollSamples,
      hash: location.hash,
    }));
    check(
      scroll.samples.length > 6,
      label +
        ': anchor must animate through intermediate positions: ' +
        JSON.stringify(scroll.samples)
    );
    check(scroll.hash === '#fundraisers', label + ': fragment destination');
    await page.goto(BASE + 'history/?lang=ru', { waitUntil: 'networkidle0' });
    const photos = await page.$$('.sx-timeline__photo');
    check(
      photos.length === 3,
      label + ': all three archive photos must remain beside their milestones'
    );
    if (photos.length === 3) {
      await photos[1].evaluate((el) => el.scrollIntoView({ block: 'center' }));
      await new Promise((r) => setTimeout(r, 350));
      const before = await page.evaluate(() => ({
        y: scrollY,
        height: document.querySelector('.sx-timeline').offsetHeight,
        rows: [...document.querySelectorAll('.sx-timeline__item')].map((el) => el.offsetTop),
      }));
      await photos[1].click();
      await page.waitForSelector('.lbx');
      check(
        /2\s*\/\s*3/.test(await page.$eval('.lbx__count', (el) => el.textContent)),
        label + ': correct photo opens'
      );
      if (mobile) {
        const client = await page.createCDPSession();
        await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 300, y: 400 }] });
        await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 100, y: 400 }] });
        await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await page.waitForFunction(() => /3\s*\/\s*3/.test(document.querySelector('.lbx__count').textContent));
        await client.detach();
      }
      await page.keyboard.press('Escape');
      await page.waitForSelector('.lbx', { hidden: true });
      const after = await page.evaluate(() => ({
        y: scrollY,
        height: document.querySelector('.sx-timeline').offsetHeight,
        rows: [...document.querySelectorAll('.sx-timeline__item')].map((el) => el.offsetTop),
        focus: document.activeElement?.classList.contains('sx-timeline__photo'),
      }));
      check(
        before.height === after.height &&
          JSON.stringify(before.rows) === JSON.stringify(after.rows),
        label + ': no timeline layout shift'
      );
      check(Math.abs(before.y - after.y) < 3, label + ': closing photo preserves reading position');
      check(after.focus, label + ': focus returns to the photograph');
      if (mobile) {
        const client = await page.createCDPSession();
        const box = await photos[1].boundingBox();
        const x = Math.round(box.x + box.width / 2);
        const y = Math.round(box.y + box.height / 2);
        await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
        for (let step = 1; step <= 8; step++) {
          await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - step * 20 }] });
          await new Promise(resolve => setTimeout(resolve, 20));
        }
        await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await page.waitForFunction(y => scrollY > y + 40, {}, after.y);
        check(await page.$('.lbx') === null, label + ': swiping over inline photograph scrolls the page');
        await client.detach();
      }
    }
    console.log(label + ': tested smooth anchor, open fields, archive stability');
    await page.close();
  }
  assert.deepEqual(failures, []);
  console.log('Anchor and timeline regression passed.');
} finally {
  await browser.close();
}
