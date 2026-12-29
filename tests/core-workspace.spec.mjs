import {test,expect} from '@playwright/test';
import {fallback} from '../lib/engine.mjs';

test('edits and duplicate lines retain their provenance through copy and reload',async({page})=>{
  await page.route('**/api/analyse',async route=>{
    if(route.request().method()!=='POST') return route.fulfill({json:{externalAvailable:false}});
    return route.fulfill({json:fallback(route.request().postDataJSON().text)});
  });
  await page.addInitScript(()=>{
    if(navigator.clipboard?.writeText) navigator.clipboard.writeText=async text=>{window.__briefCopy=text};
  });
  await page.goto('./');
  await expect(page.locator('main')).toHaveAttribute('data-ready','true');
  await page.getByLabel('Client request text').fill('Build a modern website quickly.');
  await page.getByRole('button',{name:/Analyse Request/}).click();
  await expect(page.getByLabel('Brief line 1')).toHaveValue('website');
  await page.getByRole('button',{name:/Add line/}).click();
  await page.getByLabel('Brief line 2').fill('website');
  await expect(page.getByText('(added by you)')).toHaveCount(1);
  await expect(page.getByText(/Evidence coverage: 100%/)).toBeVisible();
  await page.getByRole('button',{name:/Copy full brief/}).click();
  await expect.poll(()=>page.evaluate(()=>window.__briefCopy)).toContain('website (added by you)');
  await page.reload();
  await expect(page.locator('main')).toHaveAttribute('data-ready','true');
  await expect(page.getByLabel('Brief line 2')).toHaveValue('website');
  await expect(page.getByText('(added by you)')).toHaveCount(1);
  await page.getByLabel('Brief line 1').fill('website revised');
  await page.getByLabel('Brief line 1').fill('website');
  await expect(page.getByText('(added by you)')).toHaveCount(2);
});
