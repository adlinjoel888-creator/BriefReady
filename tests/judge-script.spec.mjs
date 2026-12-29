import {test,expect} from '@playwright/test';
import {fallback} from '../lib/engine.mjs';

async function installDeterministicAPI(page){
  await page.route('**/api/analyse',async route=>{
    if(route.request().method()!=='POST') return route.fulfill({json:{externalAvailable:false}});
    const body=route.request().postDataJSON();
    if(body.action==='assistant') return route.fulfill({json:{mode:'rules'}});
    return route.fulfill({json:fallback(body.text)});
  });
}

test('60-second judge script works in an isolated browser session',async({page,context})=>{
  await page.addInitScript(()=>{
    Object.defineProperty(window,'SpeechRecognition',{value:undefined,configurable:true});
    Object.defineProperty(window,'webkitSpeechRecognition',{value:undefined,configurable:true});
    window.__briefReadyCopied='';
    const original=navigator.clipboard?.writeText?.bind(navigator.clipboard);
    if(original) navigator.clipboard.writeText=async value=>{window.__briefReadyCopied=value;try{await original(value)}catch{}};
  });
  await installDeterministicAPI(page);

  // 1. A fresh context opens directly on the prefilled workspace.
  expect(await context.pages()).toContain(page);
  await page.goto('./');
  await expect(page.locator('main')).toHaveAttribute('data-ready','true');
  const request=page.getByLabel('Client request text');
  await expect(request).toHaveValue(/bakery/);
  await expect(page.getByRole('button',{name:/Analyse Request/})).toBeVisible();

  // 2–4. Analyse, check a source quote and confirm evidence coverage.
  await request.fill('Build a modern website quickly.');
  await page.getByRole('button',{name:/Analyse Request/}).click();
  await page.getByRole('tab',{name:'Analysis'}).click();
  await page.getByRole('button',{name:/website.*↗/i}).first().click();
  await expect(page.locator('mark')).toHaveText('website');
  await page.getByRole('tab',{name:'Brief'}).click();
  await expect(page.getByText(/Evidence coverage: 100%/)).toBeVisible();

  // 5–6. User additions are labeled, evidence remains stable, edits persist, and copy works.
  await page.getByRole('button',{name:/Add line/}).click();
  await page.getByLabel('Brief line 2').fill('Added decision for review');
  await expect(page.getByText('(added by you)').first()).toBeVisible();
  await expect(page.getByText(/Evidence coverage: 100%/)).toBeVisible();
  await page.getByRole('button',{name:/Copy full brief/}).click();
  await expect(page.getByText('Copied to clipboard.')).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.__briefReadyCopied)).toMatch(/DRAFT BRIEF/);
  await page.getByRole('tab',{name:'Analysis'}).click();
  await page.getByRole('tab',{name:'Brief'}).click();
  await expect(page.getByLabel('Brief line 2')).toHaveValue('Added decision for review');

  // 7. Risk summary remains visible in the workspace.
  await expect(page.getByText('RISK REDUCTION SUMMARY')).toBeVisible();

  // 8. Synthetic messy email: cleanup note, masking toast and sane analysis.
  await request.fill('Hi team,\nPlease build a modern booking website for my studio.\nBest,\nAlex (alex@example.test)');
  const browserOnly=await page.getByText(/Browser-only analysis; your request text is not sent anywhere/).count()>0;
  let submittedText='';
  page.on('request',req=>{
    if(req.url().includes('/api/analyse')&&req.method()==='POST'){
      try{submittedText=req.postDataJSON().text||''}catch{}
    }
  });
  await page.getByRole('button',{name:/Reality Check/}).click();
  await expect(page.getByText(/We removed non-requirement text/)).toBeVisible();
  await expect(page.locator('.sourceText')).toContainText('Alex (alex@example.test)');
  if(browserOnly){
    await expect.poll(()=>submittedText).toBe('');
    await page.getByRole('button',{name:/Analyse Request/}).click();
    await expect.poll(()=>submittedText).toBe('');
  }else{
    await page.getByRole('button',{name:/Analyse Request/}).click();
    await expect(page.getByText(/1 email address masked before analysis/)).toBeVisible();
    await expect.poll(()=>submittedText).toContain('alex@example.test');
  }

  // 9. The phone-width layout keeps the input and primary action usable.
  await page.setViewportSize({width:375,height:812});

  await expect(request).toBeVisible();
  await expect(page.getByRole('button',{name:/Analyse Request/})).toBeVisible();
  const dimensions=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
  expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.width);

  // 10. Unsupported speech gives a visible message; clipboard remains available.
  await expect(page.getByText(/Voice input isn't supported/)).toBeVisible();
  await page.getByRole('button',{name:/Copy full brief/}).click();
  await expect(page.getByText('Copied to clipboard.')).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.__briefReadyCopied)).toMatch(/DRAFT BRIEF/);
});


test('Round 3 judge path covers stakeholder responses, scope comparison and client export', async ({ page }) => {
  await page.addInitScript(() => {
    window.__briefReadyCopied = '';
    // Use a deterministic clipboard stub in Chromium, Firefox and WebKit.
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async value => { window.__briefReadyCopied = value; } }
    });
    const originalExecCommand = document.execCommand?.bind(document);
    document.execCommand = command => {
      if (command === 'copy') {
        window.__briefReadyCopied = document.activeElement?.value || window.__briefReadyCopied;
        return true;
      }
      return originalExecCommand ? originalExecCommand(command) : false;
    };
  });
  await installDeterministicAPI(page);
  await page.goto('./');
  await expect(page.locator('main')).toHaveAttribute('data-ready', 'true');

  // Stakeholder flow: create a role link, submit an answer, import and accept it.
  await page.getByRole('heading', { name: 'Clarify, compare and deliver' }).scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: 'Copy share link' }).first().click();
  await expect.poll(() => page.evaluate(() => window.__briefReadyCopied)).toContain('#brq=');
  const shareUrl = await page.evaluate(() => window.__briefReadyCopied);
  await page.goto(shareUrl);
  // The generated share URL differs only by its fragment; force a fresh document load
  // to model the stakeholder opening the link in a separate tab/browser session.
  await page.reload();
  await expect(page.locator('.r3-respondent')).toBeVisible();
  await page.locator('.r3-respondent textarea').first().fill('The client approves the proposed direction.');
  await page.getByRole('button', { name: /Prepare response link/i }).click();
  await expect.poll(() => page.evaluate(() => window.__briefReadyCopied)).toContain('#branswers=');
  const responseUrl = await page.evaluate(() => window.__briefReadyCopied);
  await page.getByRole('button', { name: /Return to project workspace/i }).click();
  await expect(page.getByRole('heading', { name: 'Clarify, compare and deliver' })).toBeVisible();
  await page.getByLabel('Paste the response link returned by a stakeholder').fill(responseUrl);
  await page.getByRole('button', { name: /Import response/i }).click();
  await expect(page.getByText('Needs review').first()).toBeVisible();
  await page.locator('.r3-answer').first().getByRole('checkbox', { name: 'Accept' }).check();
  await page.getByRole('button', { name: /Add accepted answers to brief/i }).click();
  await expect(page.locator('.toast')).toContainText(/1 reviewed answer\(s\) added to the brief/i);
  await expect(page.locator('input[aria-label^="Brief line"]').last()).toHaveValue(/stakeholder-confirmed; human reviewed/);

  // Scope comparison: detect a new requirement and page-count conflict.
  const revised = page.getByLabel('Revised client request');
  await revised.fill('Build a 12-page website with a payment integration.');
  await page.getByRole('button', { name: /Compare versions/i }).click();
  await expect(page.getByText('Added in revised request')).toBeVisible();
  await expect(page.locator('.r3-added').filter({ hasText: '12-page website' })).toBeVisible();
  await expect(page.getByText('Page count:', { exact: true })).toBeVisible();

  // Export: generate a summary HTML file without private internal notes by default.
  await page.getByLabel('Document template').selectOption('summary');
  await page.getByLabel('Internal notes (not included by default)').fill('PRIVATE TEAM NOTE');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /Download HTML/i }).click();
  const download = await downloadPromise;
  const stream = await download.createReadStream();
  let html = '';
  for await (const chunk of stream) html += chunk.toString();
  expect(html).toContain('Project Brief — Quick Summary');
  expect(html).not.toContain('PRIVATE TEAM NOTE');
});
