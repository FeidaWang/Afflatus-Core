import {chromium} from '@playwright/test';
import lighthouse from 'lighthouse';
import assert from 'node:assert/strict';

// Use only Playwright's isolated Chromium. Keep Lighthouse reports off public logs.
const browser = await chromium.launch({args:['--remote-debugging-port=9327']});
try {
  for(const path of ['/en/index.html','/zh/elections.html?event=vic-2026&office=assembly']){
    const report = await lighthouse('https://feida.au'+path, {port:9327,onlyCategories:['performance'],logLevel:'silent',output:'json'});
    const {audits,runtimeError}=report.lhr;
    assert.ok(!runtimeError);
    assert.equal(new URL(report.lhr.finalDisplayedUrl).hostname,'feida.au');
    const values=['largest-contentful-paint','total-blocking-time','cumulative-layout-shift'].map(key=>audits[key].numericValue);
    assert.ok(values.every(Number.isFinite));
    console.log(path,'LCP (ms), TBT (ms), CLS',values);
    if(values[0]>2500 || values[1]>200 || values[2]>0.1) console.warn('::warning::Live sample exceeds a release budget. Check against the private build medians.');
  }
} finally {await browser.close()}
