import {test, expect} from '@playwright/test'
test('test for Assignment no 4', async({page})=>
{   
    const useremail:string = 'anudeshmukh@gmail.com';
    const useremail2:string = 'rushi@gmail.com';
// Sign in and create a first booking by filtering for Conference events in Hyderabad with search text World, selecting quantity 1, and completing checkout with deterministic customer details.
  await page.goto('/login');
  await page.getByRole('textbox', { name: 'Email' }).fill(useremail);
  await page.getByRole('textbox', { name: 'Password' }).fill('Anu@2026');
  await page.getByRole('button', { name: 'Sign In' }).click();
  await expect(page.getByTestId('nav-events')).toBeVisible();
  await page.getByTestId('nav-events').click();
  await page.getByRole('textbox', { name: 'Search events, venues…' }).fill('world');
  await page.getByRole('combobox').first().selectOption('Conference');
  await page.getByRole('combobox').nth(1).selectOption('Hyderabad');
  await expect(page.getByRole('heading', { name: 'World Tech Summit' })).toBeVisible();
  await page.getByTestId('book-now-btn').first().click();

  await expect(page.getByRole('heading', { name: 'World Tech Summit' })).toBeVisible();
  await expect(page.locator('#ticket-count')).toContainText('1', {timeout:7000});
  await page.getByRole('textbox', { name: 'Full Name*' }).fill('Anupama');
  await page.getByTestId('customer-email').fill(useremail);
  await page.getByRole('textbox', { name: 'Phone Number*' }).fill('+918669467785');
  await page.getByRole('button', { name: 'Confirm Booking' }).click();
  await expect(page.getByRole('heading', {name: 'Booking Confirmed!'})).toBeVisible();
// Capture the returned event title, booking reference, ticket count, total text, and customer email from that first booking.
const firstBookingTitle = (await page.getByRole('heading', { name: 'World Tech Summit' }).textContent())?.trim()??'';
const firstbookingRef = (await page.locator('.booking-ref').textContent())?.trim();
const firstBookingTicketCount = await page.getByText('Tickets', {exact:true}).locator('..').locator('span').last().textContent();
const firstBookingTotalAmount = await page.getByText('Total', {exact:true}).locator('..').locator('span').last().textContent();
await page.waitForLoadState('networkidle');
console.log('firstBookingTitle: '+ firstBookingTitle);
console.log('firstbookingRef: '+ firstbookingRef);
console.log('firstBookingTicketCount: '+ firstBookingTicketCount);
console.log('firstBookingTotalAmount: '+ firstBookingTotalAmount);
await expect( page.getByRole('heading', {name: 'Booking Confirmed!'})).toBeVisible();

// Confirm the first event title is World Tech Summit, the booking reference is non-empty, and the ticket count is 1.
expect(firstBookingTitle).toBe('World Tech Summit');
expect(firstbookingRef).toBeTruthy();
expect(firstBookingTicketCount).toBe('1');
// Return to the Events catalog and create a second booking by filtering for Festival events in Delhi with search text Dilli and quantity 2.
  await page.getByTestId('nav-events').click();
  await page.getByRole('textbox', { name: 'Search events, venues…' }).fill('Dilli');
  await page.getByRole('combobox').first().selectOption('Festival');
  await page.getByRole('combobox').nth(1).selectOption('Delhi');
  await expect(page.getByRole('heading', { name: 'Dilli Diwali Mela' })).toBeVisible();
  await page.getByTestId('book-now-btn').first().click();
  await expect(page.getByRole('heading', { name: 'Dilli Diwali Mela' })).toBeVisible();
  await expect(page.locator('#ticket-count')).toContainText('1');
  await page.getByRole('button', { name: '+' }).click();
  await expect(page.locator('#ticket-count')).toHaveText('2');
  await page.getByRole('textbox', { name: 'Full Name*' }).fill('Rushi');
  await page.getByTestId('customer-email').fill(useremail2);
  await page.getByRole('textbox', { name: 'Phone Number*' }).fill('+912879607558');
  await page.getByRole('button', { name: 'Confirm Booking' }).click();
  await expect(page.getByRole('heading', {name: 'Booking Confirmed!'})).toBeVisible();
// Capture the second booking payload and confirm its reference and event title differ from the first booking, with ticket count 2.
const secondBookingTitle = (await page.getByRole('heading', { name: 'Dilli Diwali Mela' }).textContent())?.trim()??'';
const secondbookingRef = (await page.locator('.booking-ref').textContent())?.trim();
const secondBookingTicketCount = await page.getByText('Tickets', {exact:true}).locator('..').locator('span').last().textContent();
const secondBookingTotalAmount = await page.getByText('Total', {exact:true}).locator('..').locator('span').last().textContent();
await page.waitForLoadState('networkidle');
console.log('secondBookingTitle: '+ secondBookingTitle);
console.log('secondbookingRef: '+ secondbookingRef);
console.log('secondBookingTicketCount: '+ secondBookingTicketCount);
console.log('secondBookingTotalAmount: '+ secondBookingTotalAmount);
await expect( page.getByRole('heading', {name: 'Booking Confirmed!'})).toBeVisible();

// Open My Bookings and locate both cards by booking reference text only. Do not assume card order.
await page.getByTestId('nav-bookings').click();
await expect(page.getByRole('heading', {name: 'My Bookings'})).toBeVisible();
const card1 = page.getByTestId('booking-card').filter({hasText: firstbookingRef}).first();
const card2 = page.getByTestId('booking-card').filter({hasText: secondbookingRef}).first();
// Confirm each matched card is visible and shows confirmed status.
await expect(card1).toBeVisible();
await expect(card1).toContainText('confirmed');

await expect(card2).toBeVisible();
await expect(card2).toContainText('confirmed');
// On each card, confirm event title, ticket count text, and total text match the stored booking payload for that reference.
await expect(card1.getByRole('heading', {name: 'World Tech Summit'})).toHaveText(firstBookingTitle);
const actualCard1 = await card1.locator('span').filter({hasText: 'ticket'}).textContent();
expect(actualCard1?.trim().split(' ')[1]).toBe(firstBookingTicketCount?.trim());
await expect(card2.getByRole('heading', {name: 'Dilli Diwali Mela'})).toHaveText(secondBookingTitle);
const actualCard2 = await card2.locator('span').filter({hasText: 'ticket'}).textContent();
expect(actualCard2?.trim().split(' ')[1]).toBe(secondBookingTicketCount?.trim());
// Open the first booking’s detail page from its matched card and confirm breadcrumb or header reference, main event title, customer email, payment summary tickets/total, and a numeric booking id.
await card1.getByRole('button', {name: 'View Details'}).click();
await expect(page.getByRole('heading', {name: 'Event Details'})).toBeVisible();
await expect(page.getByRole('heading', {name: firstBookingTitle})).toBeVisible();
expect(await page.locator('span').filter({hasText: 'Email'}).locator('..').locator('span').last().textContent()).toBe(useremail);
expect(await page.locator('span').filter({hasText: 'Tickets'}).locator('..').locator('span').last().textContent()).toBe(firstBookingTicketCount);
expect(await page.locator('span').filter({hasText: 'Total Paid'}).locator('..').locator('span').last().textContent()).toBe(firstBookingTotalAmount);
const numericId1= await page.locator('span').filter({hasText: 'Booking ID'}).locator('..').locator('span').last().textContent();
expect(numericId1?.trim()).toMatch(/\d+$/);
// Return to My Bookings, re-find the second booking by reference, open its detail page, and confirm title, tickets (2), total, and that the first booking’s reference does not appear by mistake.
await page.getByTestId('nav-bookings').click();
await expect(page.getByRole('heading', {name: 'My Bookings'})).toBeVisible();

await card2.getByRole('button', {name: 'View Details'}).click();
await expect(page.getByRole('heading', {name: 'Event Details'})).toBeVisible();
await expect(page.getByRole('heading', {name: secondBookingTitle})).toBeVisible();
expect(await page.locator('span').filter({hasText: 'Email'}).locator('..').locator('span').last().textContent()).toBe(useremail2);
expect(await page.locator('span').filter({hasText: 'Tickets'}).locator('..').locator('span').last().textContent()).toBe(secondBookingTicketCount);
expect(await page.locator('span').filter({hasText: 'Total Paid'}).locator('..').locator('span').last().textContent()).toBe(secondBookingTotalAmount);
const numericId2= await page.locator('span').filter({hasText: 'Booking ID'}).locator('..').locator('span').last().textContent();
expect(numericId2?.trim()).toMatch(/\d+$/);
});
