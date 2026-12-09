import { test, expect } from '@playwright/test';

test('Open the EventHub login page', async ({ page }) => {
  await page.goto('https://eventhub.rahulshettyacademy.com/login');
  await expect(page.getByRole('heading',{name: 'Sign in to EventHub'})).toBeVisible();
  await expect(page.getByPlaceholder('you@email.com')).toBeVisible();
  await expect(page.getByRole('button', {name:'Sign In'})).toBeVisible();
});

test('Verify login page smoke check', async ({page})=>
{
   await page.goto('https://eventhub.rahulshettyacademy.com/login');
   await expect(page.locator('input[type="password"]')).toBeVisible();
   await expect(page).toHaveURL(/\/login/);
   await expect(page.getByRole('heading',{name: 'Sign in to EventHub'})).toBeVisible();
});
