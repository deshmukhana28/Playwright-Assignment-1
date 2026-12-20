import {test, expect} from '@playwright/test';

test('test for Assignment no 5', async({page}) =>
{
    const useremail:string = 'anudeshmukh@gmail.com';
    const expectedTitles = ['Holi Mela - Delhi',
                            'Hollywood Monsoon Concert — Mumbai',
                            'Ai Tech Summit - Hyderabad',
                            'Science Workshop - Bangalore'];
    // Sign in with valid credentials.
    await page.goto('/login');
    await page.getByRole('textbox', { name: 'Email' }).fill(useremail);
    await page.getByRole('textbox', { name: 'Password' }).fill('Anu@2026');
    await page.getByRole('button', { name: 'Sign In' }).click();

    // Prepare a mock events dataset with at least four realistic events that differ by id, title, category, city, price, and available seats. Include at least:
    // one Conference in Hyderabad
    // one Festival in Delhi
    // one Concert in Mumbai
    // one Workshop in Bangalore
    const fakepayload = { "success": true, "data": [ {
            "id": 285,
            "title": "Holi Mela - Delhi",
            "description": "Celebrate the Festival of Lights at the grandest Diwali Mela in North India. Enjoy 200+ stalls of artisanal crafts, street food, folk performances, fireworks, and cultural showcases spanning three vibrant evenings.",
            "category": "Festival",
            "venue": "Pragati Maidan Exhibition Grounds",
            "city": "Delhi",
            "eventDate": "2026-12-20T17:00:00.000Z",
            "price": "300",
            "totalSeats": 10000,
            "availableSeats": 10000,
            "imageUrl": "https://images.unsplash.com/photo-1605810230434-7631ac76ec81?w=800",
            "isStatic": true,
            "userId": null,
            "createdAt": "2026-12-14T02:39:14.874Z",
            "updatedAt": "2026-12-15T09:02:15.239Z"
        },
        {
            "id": 284,
            "title": "Hollywood Monsoon Concert — Mumbai",
            "description": "An unforgettable evening of live music performed by A-list playback singers under the open Mumbai sky. Featuring chart-toppers from the last three decades with a stunning light show and pyrotechnics.",
            "category": "Concert",
            "venue": "mumbai, Worli stadum",
            "city": "Mumbai",
            "eventDate": "2026-12-11T19:00:00.000Z",
            "price": "2500",
            "totalSeats": 3000,
            "availableSeats": 3000,
            "imageUrl": "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800",
            "isStatic": true,
            "userId": null,
            "createdAt": "2026-12-14T02:39:14.864Z",
            "updatedAt": "2026-12-18T21:44:20.203Z"
        },
        {
            "id": 283,
            "title": "Ai Tech Summit - Hyderabad",
            "description": "A premier technology conference bringing together 500+ industry leaders, startup founders, and engineers for two days of keynotes, workshops, and networking. Topics include AI/ML, cloud infrastructure, DevSecOps, and the future of the Indian tech ecosystem.",
            "category": "Conference",
            "venue": "Hyderabad, Hitech city",
            "city": "Hyderabad",
            "eventDate": "2026-12-18T09:00:00.000Z",
            "price": "1000",
            "totalSeats": 50,
            "availableSeats": 50,
            "imageUrl": "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800",
            "isStatic": true,
            "userId": null,
            "createdAt": "2026-12-14T02:39:14.852Z",
            "updatedAt": "2026-12-15T09:57:28.825Z"
        },
        {
            "id": 34735,
            "title": "Science Workshop - Bangalore",
            "description": "",
            "category": "Workshop",
            "venue": "Banglore",
            "city": "Bangalore",
            "eventDate": "2026-12-28T07:52:00.000Z",
            "price": "500",
            "totalSeats": 100,
            "availableSeats": 100,
            "imageUrl": null,
            "isStatic": false,
            "userId": 17164,
            "createdAt": "2026-12-06T07:52:28.656Z",
            "updatedAt": "2026-12-06T07:52:28.656Z"
        }],
    "pagination": { "total": 4, "page": 1, "limit": 12, "totalPages": 1 }};
    // Before opening Events, install route interception so the catalog request and matching event-detail request return data from that same mock dataset.
    await page.route("https://api.eventhub.rahulshettyacademy.com/api/events?page=1&limit=12", 
        async route =>{
            const response = await route.fetch();
            await route.fulfill({response, json: fakepayload});
        }
    );
    
    // Open Events and confirm the Upcoming Events heading is visible.
    await expect(page.getByTestId('nav-events')).toBeVisible();
    await page.getByTestId('nav-events').click();
    await page.waitForResponse("https://api.eventhub.rahulshettyacademy.com/api/events?page=1&limit=12");
    await expect( page.getByRole('heading', {name: 'Upcoming Events'})).toBeVisible();
    await page.screenshot({path: "eventPageAfterFakeResponse.png"});
    // Confirm exactly four event cards appear, all four mocked titles are visible, and the live title World Tech Summit does not appear.
    const cards = page.getByTestId('event-card');
    await expect(cards).toHaveCount(4);
    for(const [index, expectedTitle] of expectedTitles.entries())
    {
        const title = cards.nth(index).locator('h3');
        console.log(await title.textContent());
        await expect(title).toHaveText(expectedTitle);
    }
    await expect(cards.getByText('World Tech Summit')).toHaveCount(0);
    
    // Confirm each card shows price and seat availability from the mock dataset, and that title / Book Now links point at the matching mocked event id.
   await expect(cards).toHaveCount(fakepayload.data.length);
   for(const event of fakepayload.data)
   {
    const card = cards.filter({has: page.getByRole('heading', {name: event.title})});
    await expect(card).toHaveCount(1);
    const formattedPrice = Number(event.price).toLocaleString('en-US');
    await expect(card.locator('.text-lg.font-bold.text-indigo-700')).toContainText(`$${formattedPrice}`);
    await expect(card).toContainText(`${event.availableSeats} seats available`);
    const titleLink = card.getByRole('link', {name:  `${event.title}`, exact:true});
    await expect(titleLink).toHaveAttribute('href', `/events/${event.id}`);

    const bookNowLink = card.getByRole('link',{name: 'Book Now'});
    await expect(bookNowLink).toHaveAttribute('href', `/events/${event.id}`);
   }
   await page.screenshot({path: 'beforefiltering.png'});
    // Filter with the Hyderabad conference keyword, category Conference, and city Hyderabad until exactly one card remains, then store that mock record.
// issue: after filtering the mick response disappear, and original data is shown ******************************************************************************** 
    /**
     await page.getByPlaceholder('Search events, venues…').fill('Hyderabad');
    await page.locator('select').first().selectOption('Conference');
    await page.locator('select').last().selectOption('Hyderabad');

    await expect(cards).toHaveCount(1);
    console.log('count: ' + await cards.count());
    await page.screenshot({path: 'aftertfiltering.png'});

    const title = await cards.locator('h3').textContent();
    const price = await cards.locator('.text-lg.font-bold.text-indigo-700').textContent();
    console.log('title: '+title+' price: '+price);
    await page.screenshot({path: 'aftertfiltering1.png'});
     */
   
    // Open Book Now from the remaining card and confirm the detail page path, title, price, venue/city, and available seats match the stored mock record.
    await cards.first().getByRole('link', {name: 'Book Now'}).click();
    await expect(page).toHaveURL(/\/events\/285$/);
    await page.screenshot({path: 'openenevtPage.png'});
  //await expect(page.getByRole('heading', { name: 'Book Tickets', level: 2 })).toBeVisible();

//issue: getting empty page with No event Found Msg, so cannot perform further validations ********************************************************************
    // Confirm ticket quantity starts at 1, total equals the mock price for one ticket, then increase quantity to 2 and confirm the total becomes price × 2.
    // Do not use hard-coded waits; rely on Playwright’s built-in waiting for UI updates.
});
