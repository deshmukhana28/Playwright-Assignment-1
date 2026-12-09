import { test, expect, Page, Browser } from '@playwright/test';

test('Open the EventHub login page', async ({ page }) => {
  //Page fixture (page): Playwright provides one ready-to-use browser page (tab) for the test.
  await page.goto('/login');
  await expect(page.getByRole('heading',{name: 'Sign in to EventHub'})).toBeVisible();
  await expect(page).toHaveTitle(/EventHub/);
  await expect(page.getByRole('button', {name:'Sign In'})).toBeVisible();

  await expect(page.getByPlaceholder('you@email.com')).toBeVisible();
  await page.getByPlaceholder('you@email.com').fill('beginner@sample.com');
  await expect(page.getByPlaceholder('you@email.com')).toHaveValue('beginner@sample.com');
  
});
test('Verify fresh browser context', async({browser})=>
{
  //Browser context (browser.newContext()): A separate session container that holds its own cookies, local storage, and session state.
  //Fresh context: Starts with isolated browser state, separate from other contexts. This is useful for testing scenarios such as a new user session or a fresh login.
 const context = await browser.newContext();
 const page = await context.newPage();
 await page.goto('https://eventhub.rahulshettyacademy.com/login');
 await expect(page.getByRole('heading', {name: 'Sign in to EventHub'})).toBeVisible();
 await expect(page.getByPlaceholder('you@email.com')).toBeEmpty();
 await context.close();
});


