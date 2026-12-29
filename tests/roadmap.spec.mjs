import {test,expect} from '@playwright/test';

test('project roadmap and verification panels are absent from the client workspace',async({page})=>{
 await page.goto('/');
 await expect(page.locator('main')).toHaveAttribute('data-ready','true');
 await expect(page.getByRole('button',{name:'Round 3 roadmap'})).toHaveCount(0);
 await expect(page.getByText('Project verification · Sections 11–14')).toHaveCount(0);
 await expect(page.getByRole('button',{name:/Analyse Request/})).toBeVisible();
});
