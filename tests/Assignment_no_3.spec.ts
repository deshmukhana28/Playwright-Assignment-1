import {test, expect} from '@playwright/test';

test('Verify assigment no 3', async({page})=>
{
// Sign in and open the Events page from Browse Events.
 await page.goto('https://eventhub.rahulshettyacademy.com/login');
 await page.getByPlaceholder('you@email.com').fill('anudeshmukh@gmail.com');
 await page.locator('input#password').fill('Anu@2026');
 await page.getByRole('button', {name: 'Sign In'}).click();
 
 await page.getByTestId('nav-events').click();
// Confirm the Upcoming Events heading is visible.
 await expect(page.getByRole('heading',{name: 'Upcoming Events'})).toBeVisible();
 await page.getByRole('heading',{name: 'Upcoming Events'}).screenshot({path:"sc.png"});
// Use several locator strategies on the filter area: search for World, choose category Conference, and choose city Hyderabad.
await page.locator('select').first().selectOption('Conference');
await expect(page.locator('select').first()).toHaveValue('Conference');
await page.locator('select').nth(1).selectOption('Hyderabad');
await expect(page.locator('select').nth(1)).toHaveValue('Hyderabad');

// Work with the visible event cards: confirm at least one card matches, narrow to the card that shows World Tech Summit, and confirm exactly one match.
const card = page.getByTestId('event-card').filter({hasText: 'World Tech Summit'});
await expect(card.first()).toBeVisible();
await expect(card).toHaveCount(1);
await card.first().screenshot({path: 'card.png'});
// From that matching card, capture the event title, price text, and seats text.
const headline = (await card.locator('h3').textContent())?.trim()??'';
console.log(headline);
const price = await card.locator('p').textContent();
console.log(price);
const seat = await card.locator('span').filter({hasText: 'seats left'}).textContent();
console.log(seat);
const seatcount = Number(seat?.match(/\d+/));
console.log(seatcount);
// Confirm the title is World Tech Summit, the price text contains $, and the available seat count parsed from the seats text is greater than 0.
expect(headline).toBe('World Tech Summit');
expect(price).toContain('$');
expect(seatcount).toBeGreaterThan(0);
// From inside that same card only, open Book Now.
await card.getByTestId('book-now-btn').click();
await expect(page.locator('h2').filter({hasText: 'Book Tickets'})).toBeVisible();
// Confirm the detail page URL contains /events/, the main heading matches the stored title, and the price section matches the stored price text.
await expect(page).toHaveURL(/events/);
await expect(page.locator('h1')).toHaveText(headline);
await expect(page.locator('span').filter({hasText: /^\$[\d,]+$/}).first()).toHaveText(price ?? '');

// Return to the Events list, clear filters back to all categories and cities, and confirm at least three cards are visible.
await page.getByTestId('nav-events').click();
const cards = page.getByTestId('event-card');
await expect(cards.first()).toBeVisible();

const cardsCount = await cards.count();
expect(cardsCount).toBeGreaterThanOrEqual(3);
// Compare the first, second, and last card titles: all must be non-empty, and the first and last titles must differ.
const firstCardTitle = (await cards.nth(0).textContent())?.trim();
const secondCardTitle = (await cards.nth(1).textContent())?.trim();
const thirdCardTitle = (await cards.nth(2).textContent())?.trim();

expect(firstCardTitle).toBeTruthy();
expect(secondCardTitle).toBeTruthy();
expect(thirdCardTitle).toBeTruthy();

expect(firstCardTitle).not.toBe(thirdCardTitle);
// Do not use hard waits or sleep-based delays; rely on Playwright’s built-in waiting.

});
