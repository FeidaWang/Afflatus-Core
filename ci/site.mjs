import {chromium, webkit} from '@playwright/test';
import {AxeBuilder} from '@axe-core/playwright';
import assert from 'node:assert/strict';

const profiles = {
  desktop: [chromium,1440,1000,'en'],
  iphone: [webkit,440,956,'zh'],
  galaxy: [chromium,412,892,'zh']
};
const [engine,width,height,lang] = profiles[process.argv[2]];
const browser = await engine.launch();
try {
  for (const route of ['index.html','course.html','elections.html?event=vic-2026&office=assembly','elections.html?event=vic-2026&office=council']) {
    const context = await browser.newContext({viewport:{width,height},isMobile:width<600,hasTouch:width<600,reducedMotion:'reduce'});
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.name));
    const res = await page.goto('https://feida.au/'+lang+'/'+route,{waitUntil:'domcontentloaded',timeout:45000});
    assert.equal(res.status(),200);
    await page.locator('body').waitFor();
    await page.evaluate(()=>document.fonts.ready);
    assert.equal(await page.locator('html').getAttribute('lang').then(l=>l.startsWith(lang)),true);
    if(route.startsWith('elections')){
      const seatCount=route.endsWith('assembly')?88:40;
      await page.waitForFunction(n=>document.querySelectorAll('.el-v2-hemi .el-vec-check').length===n,seatCount,{timeout:30000});
      await page.locator('[data-shade=labor]').focus();
      await page.keyboard.press('Enter');
      await page.locator('[data-shade=labor][aria-pressed=true]').waitFor();
      await page.locator('.el-v2-atlas').first().waitFor();
      const {violations}=await new AxeBuilder({page}).include('.el-v2-shades').analyze();
      assert.deepEqual(violations.filter(v=>['critical','serious'].includes(v.impact)).map(v=>v.id),[]);
    }
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    assert.deepEqual(errors,[]);
    await context.close();
    console.log(process.argv[2],route,'passed');
  }
} finally {await browser.close()}
