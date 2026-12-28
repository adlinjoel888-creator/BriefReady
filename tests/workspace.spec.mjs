import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {fallback} from '../lib/engine.mjs';

async function openWorkspace(page) {
  await page.route('**/api/analyse',async route=>{
    if(route.request().method()!=='POST') return route.continue();
    const body=route.request().postDataJSON();
    if(body.action==='assistant') return route.fulfill({json:{mode:'rules'}});
    return route.fulfill({json:fallback(body.text)});
  });
  await page.goto('/');
  await expect(page.locator('main')).toHaveAttribute('data-ready','true');
}

test('analyse, highlight, edit and retain evidence coverage',async({page})=>{
  await openWorkspace(page);
  await page.getByLabel('Client request text').fill('Build a modern website quickly.');
  await page.getByRole('button',{name:/Analyse Request/}).click();
  await expect(page.locator('.sourceText')).toHaveText('Build a modern website quickly.');
  await page.getByRole('tab',{name:'Analysis'}).click();
  await page.getByRole('button',{name:/website.*↗/i}).first().click();
  await expect(page.locator('mark')).toHaveText('website');
  await expect(page.getByRole('button',{name:/modern.*↗/i})).toBeVisible();
  await page.getByRole('tab',{name:'Brief'}).click();
  await page.getByRole('button',{name:/Add line/}).click();
  await page.getByLabel('Brief line 2').fill('An added decision');
  await expect(page.getByText('(added by you)').first()).toBeVisible();
  await expect(page.getByText(/Evidence coverage: 100%/)).toBeVisible();
});

test('clipboard receives the full brief',async({page,context,browserName})=>{
  await page.addInitScript(()=>{
    const clipboard=navigator.clipboard;
    if(clipboard?.writeText) {
      const write=clipboard.writeText.bind(clipboard);
      clipboard.writeText=async text=>{await write(text);window.__copiedText=text};
    }
    document.addEventListener('copy',()=>{
      const active=document.activeElement;
      if(active instanceof HTMLTextAreaElement) window.__copiedText=active.value;
    });
  });
  await openWorkspace(page);
  if(browserName==='chromium') await context.grantPermissions(['clipboard-read','clipboard-write']);
  await page.getByRole('button',{name:/Copy full brief/}).click();
  await expect(page.getByText('Copied to clipboard.')).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.__copiedText)).toMatch(/DRAFT BRIEF/);
  // Desktop Linux CI uses a display server for real clipboard paste.
  const desktopLinux=process.platform==='linux' && test.info().project.name!=='mobile-375' && Boolean(process.env.BRIEFREADY_HEADED);
  if(browserName!=='chromium'&&!desktopLinux) return;
  const input=page.getByLabel('Client request text');
  await input.fill('');
  await input.focus();
  await page.keyboard.press('Control+V');
  await expect(input).toHaveValue(/DRAFT BRIEF/);
});

test('unsupported voice explains the limitation',async({page})=>{
  await page.addInitScript(()=>{
    Object.defineProperty(window,'SpeechRecognition',{value:undefined,configurable:true});
    Object.defineProperty(window,'webkitSpeechRecognition',{value:undefined,configurable:true});
  });
  await openWorkspace(page);
  await expect(page.getByText(/Voice input isn't supported/)).toBeVisible();
  await expect(page.getByRole('button',{name:/Voice input/})).toBeDisabled();
});

test('voice transcript can be reviewed before insertion',async({page})=>{
  await page.addInitScript(()=>{
    class TestRecognition {
      start(){
        this.onstart?.();
        this.onresult?.({results:[{0:{transcript:'A brochure'},isFinal:false}]});
      }
      stop(){this.onend?.()}
      abort(){}
    }
    Object.defineProperty(window,'SpeechRecognition',{value:TestRecognition,configurable:true});
  });
  await openWorkspace(page);
  await page.getByLabel('Client request text').fill('Build');
  await page.getByRole('button',{name:/Voice input/}).click();
  await expect(page.getByText('● Recording')).toBeVisible();
  await page.getByRole('button',{name:'Stop recording'}).click();
  await page.getByLabel('Live transcription').fill('A website');
  await page.getByRole('button',{name:'Insert transcript'}).click();
  await expect(page.getByLabel('Client request text')).toHaveValue(/Build[\s\S]*A website/);
});

test('keyboard navigation and WCAG automated checks',async({page})=>{
  await openWorkspace(page);
  await page.getByRole('tab',{name:'Brief'}).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab',{name:'Analysis'})).toHaveAttribute('aria-selected','true');
  const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
  expect(results.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
});

test('workspace fits the viewport',async({page})=>{
  await openWorkspace(page);
  await expect(page.getByLabel('Client request text')).toBeVisible();
  await expect(page.getByRole('button',{name:/Analyse Request/})).toBeVisible();
  const dimensions=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
  expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.width);
});
