import {test, expect} from '@playwright/test';
test.only('test for Assignment no 6', async({page})=>
{
   const useremail:string = 'anudeshmukh@gmail.com';
// Sign in and confirm the My Bookings navigation is available.
  await page.goto('/login');
  await page.getByRole('textbox', { name: 'Email' }).fill(useremail);
  await page.getByRole('textbox', { name: 'Password' }).fill('Anu@2026');
  await page.getByRole('button', { name: 'Sign In' }).click();
  await expect(page.getByTestId('nav-bookings')).toBeVisible();

// Before opening My Bookings, intercept the bookings list response, fetch the live list, and change exactly one booking record at runtime.
// Keep that booking’s original id, but replace its reference code, event title, ticket count, and total amount with deterministic values that are easy to assert in the UI.
// Leave every other booking unchanged so the page still mixes live and patched data.

const fakeResponse = {
    "success": true,
    "data": [
        {
            "id": 111969,
            "eventId": 285,
            "userId": 17164,
            "customerName": "Anu",
            "customerEmail": "anudeshmukh@gmail.com",
            "customerPhone": "+919999999999",
            "quantity": 2,
            "totalPrice": "500",
            "status": "confirmed",
            "bookingRef": "D-ANUO0S",
            "createdAt": "2026-12-20T14:10:46.239Z",
            "updatedAt": "2026-12-20T14:10:46.239Z",
            "event": {
                "id": 285,
                "title": "Pune Mela 2027",
                "description": "Celebrate the Festival of Lights at the grandest Diwali Mela in North India. Enjoy 200+ stalls of artisanal crafts, street food, folk performances, fireworks, and cultural showcases spanning three vibrant evenings.",
                "category": "Festival",
                "venue": "Pragati Maidan Exhibition Grounds",
                "city": "Pune",
                "eventDate": "2026-10-20T17:00:00.000Z",
                "price": "300",
                "totalSeats": 10000,
                "availableSeats": 8,
                "imageUrl": "https://images.unsplash.com/photo-1605810230434-7631ac76ec81?w=800",
                "isStatic": true,
                "userId": null,
                "createdAt": "2026-09-14T02:39:14.874Z",
                "updatedAt": "2026-11-15T09:02:15.239Z"
            }
        },
        {
            "id": 111967,
            "eventId": 283,
            "userId": 17164,
            "customerName": "Anupama",
            "customerEmail": "anudeshmukh@gmail.com",
            "customerPhone": "+918669467785",
            "quantity": 1,
            "totalPrice": "1500",
            "status": "confirmed",
            "bookingRef": "W-NIT6IE",
            "createdAt": "2026-12-20T14:10:31.367Z",
            "updatedAt": "2026-12-20T14:10:31.367Z",
            "event": {
                "id": 283,
                "title": "World Tech Summit",
                "description": "A premier technology conference bringing together 500+ industry leaders, startup founders, and engineers for two days of keynotes, workshops, and networking. Topics include AI/ML, cloud infrastructure, DevSecOps, and the future of the Indian tech ecosystem.",
                "category": "Conference",
                "venue": "Hyderabad, Hitech city",
                "city": "Hyderabad",
                "eventDate": "2026-04-18T09:00:00.000Z",
                "price": "1500",
                "totalSeats": 500,
                "availableSeats": 8,
                "imageUrl": "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800",
                "isStatic": true,
                "userId": null,
                "createdAt": "2026-09-14T02:39:14.852Z",
                "updatedAt": "2026-10-15T09:57:28.825Z"
            }
        }
    ],
    "pagination": {
        "total": 2,
        "page": 1,
        "limit": 10,
        "totalPages": 1
    }
};

await page.route("https://api.eventhub.rahulshettyacademy.com/api/bookings?page=1&limit=10",
    async route=> {
        
        const response = await route.fetch();
        await route.fulfill({response, json: fakeResponse});
    }
);
// Store the patched booking object for later checks, then open My Bookings and confirm the My Bookings heading is visible.
const patchedBooking = fakeResponse.data.find(
    data1 => data1.id === 111969
);
expect(patchedBooking).toBeDefined();
if(!patchedBooking)
{
    throw new Error('Patch Booking not found');
}
await page.getByTestId('nav-bookings').click();
await expect(page.getByRole('heading', {name: 'My Bookings'})).toBeVisible();
const cards = page.getByTestId('booking-card');
// Locate the patched card by reference text only (never by position) and confirm the patched title, ticket count text, and total amount appear there.
const card = cards.filter( {hasText: patchedBooking.bookingRef});
await expect(card).toBeVisible();
await expect(card.locator('h3')).toHaveText(`${patchedBooking.event.title}`);
await expect(card.locator('span').filter({hasText:/ticket/i})).toContainText(`${patchedBooking.quantity} tickets`);
const formattedPrice = Number(patchedBooking.totalPrice).toLocaleString('en-US');
await expect(card.locator('.text-xl.font-bold.text-indigo-700')).toContainText(`$${formattedPrice}`);
// Confirm at least one other card still shows a different live reference or title, proving only one record was altered.
const otherLiveCardBooking = fakeResponse.data.find(
    data2 => data2.id !== patchedBooking.id
);
await expect(cards.filter({hasText: otherLiveCardBooking?.bookingRef})).toBeVisible();
// Open View Details for the patched card and confirm navigation uses the preserved booking id.
// Intercept the detail response for that same booking id so the detail fields stay aligned with the patched list values for reference, title, tickets, and total, while at least one real field such as customer email remains unchanged.

let originalDetailBooking;

const detailResponsePromise = page.waitForResponse(
  response =>
    response.url().includes(`/api/bookings/${patchedBooking.id}`) &&
    response.request().method() === 'GET'
);
await page.route(
  `**/api/bookings/${patchedBooking.id}`,
  async route => {
    const response = await route.fetch();
    const detailResponse = await response.json();
    const originalDetailBooking = detailResponse.data ?? {};
    const originalEvent = originalDetailBooking.event ?? patchedBooking.event;
    const originalEmail =
      originalDetailBooking.customerEmail ?? patchedBooking.customerEmail;

    // Patch only the required fields
    await route.fulfill({
      response,
      json: {
        ...detailResponse,
        data: {
          ...patchedBooking,
          ...originalDetailBooking,
          bookingRef: patchedBooking.bookingRef,
          quantity: patchedBooking.quantity,
          totalPrice: patchedBooking.totalPrice,
          customerEmail: originalEmail,
          event: {
            ...originalEvent,
            title: patchedBooking.event.title
          }
        }
      }
    });
  }
);
await card.getByRole('button', {name: 'View Details'}).click();
await expect(page).toHaveURL(url => url.pathname.includes(`bookings/${patchedBooking.id}`));

// Confirm the detail page breadcrumb/reference, title, payment summary tickets, and total paid match the patched values, and the customer email still matches the original live value.
await expect(page.locator('.font-mono.font-bold.text-indigo-600.bg-indigo-50.px-3.py-1.rounded-lg.text-sm')).toHaveText(patchedBooking.bookingRef);
const totalAtDetailPage = await page.locator('span').filter({hasText: 'Total Paid'}).locator('..').locator('span').last().textContent();
await expect(page.locator('.text-2xl.font-bold.text-gray-900')).toHaveText(patchedBooking.event.title);
await expect(page.locator('span').filter({hasText: 'Tickets'}).locator('..').locator('span').last()).toHaveText(`${patchedBooking.quantity}`);
await expect(page.locator('span').filter({hasText: 'Total Paid'}).locator('..').locator('span').last()).toHaveText(`$${formattedPrice}`); 
//DOUBT: need a guidance on how to compare email with original email************************************************
await expect(page.locator('span').filter({hasText: 'Email'}).locator('..').locator('span').last()).toHaveText(patchedBooking.customerEmail);
// Return to My Bookings, re-find the same card by patched reference, and confirm the total still matches the detail page.
await page.getByTestId('nav-bookings').click();
const cardredefind = cards.filter( {hasText: patchedBooking.bookingRef});
expect(await cardredefind.locator('.text-xl.font-bold.text-indigo-700').textContent()).toEqual(totalAtDetailPage);
});
