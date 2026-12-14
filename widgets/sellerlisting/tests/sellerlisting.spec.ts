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
    await expect(page.getByRole("combobox")).toHaveCount(0);
});

test("filters primary and additional specialities and resets on replacement", async ({page}) => {
    await page.goto("/");
    await expect(page.getByRole("status")).toBeVisible();
    await publish(page, [electric, plumbing]);
    const names = page.getByRole("heading", {level: 3});
    const filter = page.getByRole("combobox", {name: "Filter by speciality"});
    await expect(names).toHaveText([electric.name, plumbing.name]);
    await filter.selectOption("Boilers");
    await expect(names).toHaveText([plumbing.name]);
    await filter.selectOption("Electricians");
    await expect(names).toHaveText([electric.name]);
    await filter.selectOption("Bathrooms");
    await expect(names).toHaveCount(2);
    await filter.selectOption("Lighting");
    await filter.selectOption("");
    await expect(names).toHaveCount(2);
    await filter.selectOption("Lighting");
    await publish(page, [plumbing]);
    await expect(filter).toHaveValue("");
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
