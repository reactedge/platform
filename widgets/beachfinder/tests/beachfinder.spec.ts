import {expect, test, type Locator} from "@playwright/test";

const contract = {data: {title: "Explore the coast", description: "Search for a beach near your postcode."}};
const postcode = "BN1 1AA";
const beaches = [
    {id: "node-7", name: "Brighton Beach", latitude: 50.8198, longitude: -0.1367, distanceMiles: 0.8},
    {id: "node-8", name: "Hove Beach", latitude: 50.823, longitude: -0.175, distanceMiles: 2.3},
];
const endpoint = "**/beachfinder/beaches?*";
let widget: Locator;
let locationField: Locator;
let radius: Locator;
let submit: Locator;
let requests: URLSearchParams[];

test.beforeEach(async ({page}) => {
    requests = [];
    await page.route("**/default.json", route => route.fulfill({json: contract}));
    await page.route("**/reactedge-runtime.json", route => route.fulfill({
        json: {integrations: {beachfinderApi: {api: new URL(route.request().url()).origin}}},
    }));
    await page.route(endpoint, route => {
        const params = new URL(route.request().url()).searchParams;
        requests.push(params);
        if (params.get("postcode") !== postcode) return route.fulfill({status: 404});
        const radiusMiles = Number(params.get("radiusMiles"));
        return route.fulfill({json: {
            postcode, radiusMiles, beaches: beaches.filter(beach => beach.distanceMiles <= radiusMiles),
        }});
    });
    await page.goto("/?reactedge_debug=eager");
    widget = page.locator("beachfinder-widget");
    locationField = widget.getByLabel("UK postcode");
    radius = widget.getByLabel("Search radius");
    submit = widget.getByRole("button", {name: "Find beaches"});
    await expect(widget).toBeVisible();
    await expect(locationField).toBeVisible();
});

async function search(miles = 10, value = postcode) {
    await locationField.fill(value);
    await radius.fill(String(miles));
    await submit.click();
}

function resultsHeading() {
    return widget.getByRole("heading", {name: "Beaches near " + postcode});
}

test("Display the search title and optional introduction defined in the contract.", async ({page}) => {
    const title = widget.getByRole("heading", {name: contract.data.title});
    const intro = widget.getByText(contract.data.description);
    await expect(title).toBeVisible();
    await expect(intro).toBeVisible();
    await page.route("**/default.json", route => route.fulfill({json: {data: {title: contract.data.title}}}));
    await page.reload();
    await expect(title).toBeVisible();
    await expect(intro).toHaveCount(0);
});

test("Allow visitors to search for beaches near a UK postcode.", async () => {
    await search();
    await expect(resultsHeading()).toBeVisible();
    expect(requests[0]?.get("postcode")).toBe(postcode);
    await expect(widget.getByText("Brighton Beach")).toBeVisible();
    await expect(widget.getByText("OpenStreetMap contributors")).toBeVisible();
});

test("Allow visitors to specify a search radius between 1 and 100 miles.", async () => {
    for (const miles of [1, 25, 100]) {
        await search(miles);
        await expect(widget.getByText("found within " + miles + " mile")).toBeVisible();
        expect(requests.at(-1)?.get("radiusMiles")).toBe(String(miles));
    }
});

test("Prevent searches when the postcode is empty or the search radius is outside the permitted range.", async () => {
    await expect(submit).toBeDisabled();
    await locationField.fill("   ");
    await expect(submit).toBeDisabled();
    await locationField.fill(postcode);
    for (const value of ["0", "101"]) {
        await radius.fill(value);
        await expect(submit).toBeDisabled();
        await radius.press("Enter");
    }
    await radius.fill("10");
    await expect(submit).toBeEnabled();
    expect(requests).toHaveLength(0);
});

test("Indicate when a search for nearby beaches is in progress.", async ({page}) => {
    let release!: () => void;
    const pending = new Promise<void>(resolve => { release = resolve; });
    await page.route(endpoint, async route => {
        await pending;
        await route.fallback();
    });
    await search();
    const notice = widget.getByText("Searching for nearby beaches…");
    try {
        await expect(notice).toBeVisible();
        await expect(widget.getByRole("button", {name: "Searching…"})).toBeDisabled();
    } finally {
        release();
    }
    await expect(resultsHeading()).toBeVisible();
    await expect(notice).toBeHidden();
});

test("Display the number of beaches found within the requested distance of the supplied postcode.", async () => {
    await search(12);
    await expect(resultsHeading()).toBeVisible();
    await expect(widget.getByText("2 found within 12 miles")).toBeVisible();
    await expect(widget.getByRole("listitem")).toHaveCount(2);
    await search(2);
    await expect(widget.getByText("1 found within 2 miles")).toBeVisible();
    await expect(widget.getByRole("listitem")).toHaveCount(1);
});

test("Display each beach's name and distance in miles from the searched postcode.", async () => {
    await search();
    for (const beach of beaches) {
        const result = widget.getByRole("listitem").filter({hasText: beach.name});
        await expect(result.getByRole("heading", {name: beach.name})).toBeVisible();
        await expect(result.getByText(beach.distanceMiles + " miles away")).toBeVisible();
    }
});

test("Allow visitors to open the geographical location of each beach on OpenStreetMap in a new browser tab.", async ({page, context}) => {
    await context.route("https://www.openstreetmap.org/**", route => route.fulfill({
        contentType: "text/html", body: "Map",
    }));
    await search();
    for (const beach of beaches) {
        const opened = page.waitForEvent("popup");
        await widget.getByRole("link", {name: "View " + beach.name + " on OpenStreetMap"}).click();
        const tab = await opened;
        await expect(tab).toHaveURL(url => url.origin === "https://www.openstreetmap.org" &&
            url.searchParams.get("mlat") === String(beach.latitude) &&
            url.searchParams.get("mlon") === String(beach.longitude));
        await tab.close();
        await expect(resultsHeading()).toBeVisible();
    }
});

test("Inform visitors when no beaches are found within the selected search radius.", async ({page}) => {
    await page.route(endpoint, route => route.fulfill({json: {postcode, radiusMiles: 5, beaches: []}}));
    await search(5);
    await expect(widget.getByText("No beaches found within 5 miles of " + postcode + ".")).toBeVisible();
    await expect(widget.getByRole("listitem")).toHaveCount(0);
});

test("Inform visitors when their postcode cannot be located and allow them to correct it.", async () => {
    await search(10, "ZZ1 1ZZ");
    const error = widget.getByRole("alert");
    await expect(error).toContainText("postcode could not be found");
    await locationField.fill(postcode);
    await submit.click();
    await expect(resultsHeading()).toBeVisible();
    await expect(error).toBeHidden();
});

test("Inform visitors when the beach search service is unavailable and allow them to retry.", async ({page}) => {
    await page.route(endpoint, route => route.fulfill({status: 503}), {times: 1});
    await search(15);
    const error = widget.getByRole("alert");
    await expect(error).toContainText("temporarily unavailable");
    await expect(locationField).toHaveValue(postcode);
    await expect(radius).toHaveValue("15");
    await submit.click();
    await expect(widget.getByText("2 found within 15 miles")).toBeVisible();
    await expect(error).toBeHidden();
});
