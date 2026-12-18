import { test, expect, Page, Browser } from '@playwright/test';

// Create a Playwright configuration that sets the EventHub base URL, points to your tests folder, sets a simple retry value, and defines at least two browser projects (for example Chromium and Firefox).
test('Verify EventHub login page', async ({ page }) => {
  //Page fixture (page): Playwright provides one ready-to-use browser page (tab) for the test.
  // Write a smoke test that opens /login using the configured base URL (not a hard-coded full URL for that navigation).
  await page.goto('/login');
  
  // Assert the page title matches EventHub, the email field is visible, and the Sign In button is visible.
  await expect(page.getByRole('heading',{name: 'Sign in to EventHub'})).toBeVisible();
  await expect(page).toHaveTitle(/EventHub/);
  await expect(page.getByPlaceholder('you@email.com')).toBeVisible();
  await expect(page.getByRole('button', {name:'Sign In'})).toBeVisible();
  // In another check, use the built-in page fixture to open the login page, fill the email field with beginner@sample.com, and confirm the same field still shows that value.
  await page.getByPlaceholder('you@email.com').fill('beginner@sample.com');
  await expect(page.getByPlaceholder('you@email.com')).toHaveValue('beginner@sample.com');
  
});
test('Verify Login page with fresh browser context', async({browser})=>
{
// In the same flow, create a fresh isolated browser context and page, open the login page with the full application URL, and confirm the Sign in to EventHub heading is visible while the email field starts empty.
// Note: Browser context (browser.newContext()): A separate session container that holds its own cookies, local storage, and session state.
// Note: Fresh context: Starts with isolated browser state, separate from other contexts. This is useful for testing scenarios such as a new user session or a fresh login.
 const context = await browser.newContext();
 const page = await context.newPage();
 await page.goto('https://eventhub.rahulshettyacademy.com/login');
 await expect(page.getByRole('heading', {name: 'Sign in to EventHub'})).toBeVisible();
 await expect(page.getByPlaceholder('you@email.com')).toBeEmpty();
 // Close the isolated context when finished.
 await context.close();
});



