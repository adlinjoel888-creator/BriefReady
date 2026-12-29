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

  // 7. Risk summary and all three Round 3 roadmap commitments are visible.
  await expect(page.getByText('RISK REDUCTION SUMMARY')).toBeVisible();
  await page.getByRole('tab',{name:'Roadmap'}).click();
  await expect(page.getByRole('heading',{name:'Section 15(6): Three improvements'})).toBeVisible();
  for(const feature of ['Multi-Stakeholder Clarification Wizard','Scope Comparison & Change Detection','Client-Ready Brief Export'])
    await expect(page.getByRole('heading',{name:feature})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Round 2 verification record'})).toBeVisible();
  await expect(page.getByText('TC1 Vague')).toBeVisible();
  await expect(page.getByText('Section 12 build priorities')).toBeVisible();
  await expect(page.getByText("Section 13 judge's 60-second check")).toBeVisible();
  await expect(page.getByText('Section 14 submission checklist')).toBeVisible();
  await page.getByText('Section 14 submission checklist').click();
  await expect(page.getByRole('link',{name:/full submission checklist/})).toHaveAttribute('href',/section-14-submission-checklist/);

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
  await page.getByRole('tab',{name:'Roadmap'}).click();
  await expect(page.getByRole('heading',{name:'Round 2 verification record'})).toBeVisible();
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

test('Round 3 tools complete wizard, scope comparison and export workflows', async ({ page }) => {
  await page.goto('./');
  const tools = page.getByRole('region', { name: 'Round 3 tools' });
  await expect(tools).toBeVisible();
  await tools.getByRole('button', { name: 'Share or copy questionnaire' }).click();
  await tools.getByLabel('What outcome matters most?').fill('Book more appointments');
  await tools.getByRole('button', { name: 'Add answered items to brief' }).click();
  await expect(page.getByLabel(/Brief line/).last()).toHaveValue('Client confirmed: Book more appointments');

  await tools.getByText('Scope Comparison & Change Detection').click();
  await tools.getByPlaceholder('Paste revised client request').fill('Build a website. Maybe launch quickly. Exclude a contact form.');
  await expect(tools.getByText('Maybe launch quickly.').first()).toBeVisible();
  await expect(tools.getByText(/Conflicting “include” and “exclude”/)).toBeVisible();

  await tools.getByText('Client-Ready Brief Export').click();
  await tools.getByLabel('Template').selectOption('detailed');
  const downloadPromise = page.waitForEvent('download');
  await tools.getByRole('button', { name: 'Download client brief (HTML)' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/\.html$/);
});
