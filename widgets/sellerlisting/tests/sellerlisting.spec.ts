import {expect, test, type Page} from "@playwright/test";

const plumbing = {id: "p", name: "Oak Plumbing", category: "Plumbers", categories: ["Boilers", "Bathrooms"]};
const electric = {id: "e", name: "Bright Electric", category: "Electricians", categories: ["Lighting", "Bathrooms"]};

async function publish(page: Page, sellers: unknown[]) {
    await page.evaluate(rows => {
        window.dispatchEvent(new CustomEvent("reactedge:seller-results", {
            detail: {sellers: rows, center: {lat: 50.72, lng: -1.92}},
        }));
    }, sellers);
}

test("distinguishes waiting, empty, single and cleared results", async ({page}) => {
    await page.goto("/");
    const status = page.getByRole("status");
    await expect(status).toHaveText("Search to see matching traders.");
    await publish(page, []);
    await expect(status).toHaveText("No sellers found.");
    await publish(page, [{...plumbing, distance: 0, website: "https://example.com/"}]);
    await expect(status).toHaveText("1 seller");
    await expect(page.getByText("0.0 km away")).toBeVisible();
    await expect(page.getByRole("link")).toHaveAttribute("href", "https://example.com/");
    await publish(page, []);
    await expect(page.getByRole("heading", {level: 3})).toHaveCount(0);
    await expect(page.getByRole("button")).toHaveCount(0);
});

test("shows the main trade above the name and only additional specialities as chips", async ({page}) => {
    await page.goto("/");
    await expect(page.getByRole("status")).toBeVisible();
    await publish(page, [plumbing, {...electric, categories: [electric.category]}]);
    const cards = page.locator(".sellerCard");
    await expect(cards.locator("header p")).toHaveText([plumbing.category, electric.category]);
    await expect(cards.locator("header p + h3")).toHaveText([plumbing.name, electric.name]);
    await expect(cards.first().getByRole("listitem")).toHaveText(plumbing.categories);
    await expect(cards.last().getByRole("list")).toHaveCount(0);
});

test("filters primary and additional specialities and resets on replacement", async ({page}) => {
    await page.goto("/");
    await expect(page.getByRole("status")).toBeVisible();
    await publish(page, [electric, plumbing]);
    const names = page.getByRole("heading", {level: 3});
    await expect(page.getByRole("heading", {name: "Browse by trade"})).toBeVisible();
    const group = page.getByRole("group", {name: "Browse by trade"});
    const trade = (name: string) => group.getByRole("button", {name, exact: true});
    await expect(group.locator("button svg")).toHaveCount(6);
    await expect(trade("All trades")).toHaveAttribute("aria-pressed", "true");
    await expect(names).toHaveText([electric.name, plumbing.name]);
    await trade("Boilers").press("Space");
    await expect(trade("Boilers")).toHaveAttribute("aria-pressed", "true");
    await expect(trade("All trades")).toHaveAttribute("aria-pressed", "false");
    await expect(names).toHaveText([plumbing.name]);
    await trade("Electricians").click();
    await expect(names).toHaveText([electric.name]);
    await trade("Bathrooms").click();
    await expect(names).toHaveCount(2);
    await trade("Lighting").click();
    await trade("All trades").click();
    await expect(names).toHaveCount(2);
    await trade("Lighting").click();
    await publish(page, [plumbing]);
    await expect(trade("All trades")).toHaveAttribute("aria-pressed", "true");
    await expect(names).toHaveText([plumbing.name]);
});

test("requests cached results after subscribing and ignores invalid updates", async ({page}) => {
    await page.addInitScript(row => {
        window.addEventListener("reactedge:request-seller-results", () => {
            window.dispatchEvent(new CustomEvent("reactedge:seller-results", {detail: {sellers: [row]}}));
        });
    }, {...electric, website: "javascript:alert(1)"});
    await page.goto("/");
    await expect(page.getByText(electric.name)).toBeVisible();
    await expect(page.getByRole("link")).toHaveCount(0);
    await publish(page, [null]);
    await publish(page, [plumbing, plumbing]);
    await expect(page.getByRole("heading", {level: 3})).toHaveText([electric.name]);
});

test("trade buttons wrap on small screens without horizontal scrolling", async ({page}) => {
    await page.setViewportSize({width: 320, height: 640});
    await page.goto("/");
    await expect(page.getByRole("status")).toBeVisible();
    await publish(page, [plumbing, {...electric, categories: ["Electrical fault finding"]}]);
    const button = page.getByRole("button", {name: "Electrical fault finding"});
    await expect(button).toBeVisible();
    expect(await button.evaluate(el => el.clientHeight)).toBeGreaterThanOrEqual(96);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await button.click();
    await expect(page.getByRole("status")).toHaveText("1 seller");
});
