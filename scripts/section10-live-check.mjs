import {chromium,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';

const sites=[
  ['Primary','https://briefready-one-nu.vercel.app/'],
  ['Backup','https://adlinjoel888-creator.github.io/BriefReady/']
];
const viewports=[['desktop',{width:1280,height:800}],['mobile emulation',{width:375,height:812}]];
const results=[];
const browser=await chromium.launch();
try {
  for(const [site,url] of sites) for(const [viewport,size] of viewports) {
    const context=await browser.newContext({viewport:size,permissions:['clipboard-read','clipboard-write']});
    const page=await context.newPage();
    try {
      await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000});
      await expect(page.locator('main')).toHaveAttribute('data-ready','true',{timeout:30000});
      const request=page.getByLabel('Client request text');
      await request.fill('Build a modern website quickly.');
      await page.getByRole('button',{name:/Analyse Request/}).click();
      await expect(page.locator('.sourceText')).toHaveText('Build a modern website quickly.',{timeout:75000});
      await page.getByRole('tab',{name:'Analysis'}).click();
      await page.getByRole('button',{name:/website.*↗/i}).first().click();
      await expect(page.locator('mark')).toHaveText('website');
      await page.getByRole('tab',{name:'Brief'}).click();
      await expect(page.getByText(/Evidence coverage: 100%/)).toBeVisible();
      await page.getByRole('button',{name:/Add line/}).click();
      await page.getByLabel('Brief line 2').fill('Review the draft with the client');
      await expect(page.getByText('(added by you)').first()).toBeVisible();
      await page.getByRole('button',{name:/Copy full brief/}).click();
      await expect(page.getByText('Copied to clipboard.')).toBeVisible();
      await request.fill('');
      await request.focus();
      await page.keyboard.press('Control+V');
      await expect(request).toHaveValue(/DRAFT BRIEF/);
      const dimensions=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
      expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.width);
      results.push({site,viewport,status:'passed',checks:['analyse','source highlight','edit and evidence label','clipboard paste','layout fit']});
    } catch(error) {
      results.push({site,viewport,status:'failed',error:String(error.message).slice(0,500)});
    } finally {await context.close()}
  }
} finally {await browser.close()}
const record={date:new Date().toISOString(),method:'Automated Chromium, synthetic request, real deployments. Mobile is viewport emulation.',results};
await writeFile('scripts/section10-automated-results.json',JSON.stringify(record,null,2)+'\n');
console.log(JSON.stringify(record,null,2));
if(results.some(r=>r.status==='failed'))process.exitCode=1;
