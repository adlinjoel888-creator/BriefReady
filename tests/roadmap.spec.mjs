import {test,expect} from '@playwright/test';

test('roadmap opens separately and returns focus without changing the workspace',async({page})=>{
 await page.goto('/');
 await expect(page.locator('main')).toHaveAttribute('data-ready','true');
 await page.getByRole('tab',{name:'Questions'}).click();
 const button=page.getByRole('button',{name:'Round 3 roadmap'});
 await button.focus();
 await page.keyboard.press('Enter');
 const dialog=page.getByRole('dialog',{name:'Round 3 roadmap'});
 await expect(dialog).toBeVisible();
 await expect(dialog.getByRole('heading',{level:3})).toHaveCount(3);
 await expect(dialog.getByText('Round 2 verification record')).toHaveCount(0);
 await page.keyboard.press('Escape');
 await expect(dialog).not.toBeVisible();
 await expect(button).toBeFocused();
 await expect(page.getByRole('tab',{name:'Questions'})).toHaveAttribute('aria-selected','true');
});
