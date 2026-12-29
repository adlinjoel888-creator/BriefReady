import {test,expect} from '@playwright/test';

test('microphone denial returns to review even without an end event',async({page})=>{
 await page.addInitScript(()=>{
  class DeniedRecognition {
   start(){this.onerror?.({error:'not-allowed'})}
   abort(){}
  }
  Object.defineProperty(window,'SpeechRecognition',{value:DeniedRecognition,configurable:true});
 });
 await page.goto('/');
 await expect(page.locator('main')).toHaveAttribute('data-ready','true');
 await page.getByRole('button',{name:/Voice input/}).click();
 await expect(page.getByRole('region',{name:'Voice transcript'}).getByRole('alert')).toContainText('Microphone access was denied');
 await expect(page.getByLabel('Live transcription')).toBeEditable();
 await page.getByRole('button',{name:'Cancel'}).click();
 await expect(page.getByRole('button',{name:/Voice input/})).toBeEnabled();
});

test('stopping voice preserves the transcript if the browser never ends',async({page})=>{
 await page.addInitScript(()=>{
  class SlowRecognition {
   start(){this.onstart?.();this.onresult?.({results:[{0:{transcript:'A website'}}]})}
   stop(){}
   abort(){}
  }
  Object.defineProperty(window,'SpeechRecognition',{value:SlowRecognition,configurable:true});
 });
 await page.goto('/');
 await expect(page.locator('main')).toHaveAttribute('data-ready','true');
 await page.getByRole('button',{name:/Voice input/}).click();
 await page.getByRole('button',{name:'Stop recording'}).click();
 await expect(page.getByLabel('Live transcription')).toBeEditable();
 await expect(page.getByLabel('Live transcription')).toHaveValue('A website');
 await page.getByRole('button',{name:'Insert transcript'}).click();
 await expect(page.getByLabel('Client request text')).toHaveValue(/A website/);
});
