import {expect, test} from "@playwright/test";
import contract from "../public/default.json" with {type: "json"};
import {readFile} from "node:fs/promises";

for (const width of [375, 1200]) {
    test(`quote, edit and download at ${width}px`, async ({page}) => {
        await page.setViewportSize({width, height: 800});
        await page.goto("/?reactedge_debug=eager");
        const click = (name: string) => page.getByRole("button", {name}).click();
        await click("Get my website quote");
        const total = page.locator(".total strong");
        await expect(total).toHaveText("£30");
        await click("Continue");
        await page.getByLabel("What is the purpose").fill("Garden design");
        await page.getByLabel("Email for project").fill("client@example.com");
        await page.getByLabel("What problem").fill("Show previous projects");
        const startingPoint = page.getByLabel("Choose a starting point");
        const design = page.getByLabel("Edit your website brief");
        await startingPoint.selectOption("florist");
        await expect(design).toHaveValue(/Home, Privacy and Contact/);
        const edited = await design.inputValue() + " Keep the headings short.";
        await design.fill(edited);
        await startingPoint.selectOption("custom");
        await expect(design).toHaveValue("");
        const custom = "Centred headings with softly rounded corners.";
        await design.fill(custom);
        await startingPoint.selectOption("florist");
        await expect(design).toHaveValue(edited);
        if (width === 375) await startingPoint.selectOption("custom");
        const expected = width === 375 ? custom : edited;
        await expect(total).toHaveText("£30");
        await click("Continue");
        await page.getByLabel("Other").check();
        await expect(total).toHaveText("£35");
        await page.getByLabel("Paste the palette").fill("#ffffff #222222");
        await click("Continue");
        await page.getByLabel("Region map").check();
        await expect(page.locator("dialog textarea")).toHaveCount(0);
        await page.getByLabel("Include hosting").check();
        await page.getByLabel("Access the source").check();
        await expect(total).toHaveText("£96");
        const dialog = page.getByRole("dialog");
        expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
        await click("Review quote");
        await expect(page.getByLabel("Domain without")).toBeVisible();
        await page.getByLabel("Domain without").fill("example.com");
        await page.getByRole("checkbox", {name: /I confirm/}).check();
        await page.getByLabel("Domain without").fill("example.org");
        await expect(page.getByRole("checkbox", {name: /I confirm/})).not.toBeChecked();
        await page.getByLabel("Include hosting").uncheck();
        await click("Review quote");
        await expect(page.getByText(/Prompt 2|ReactEdge integration/)).toHaveCount(0);
        await expect(page.locator("aside").getByText(/Region map/)).toBeVisible();
        await click("Back");
        await page.getByLabel("Region map").uncheck();
        await click("Review quote");
        await expect(page.getByText(expected)).toBeVisible();
        await expect(page.getByText(/No ReactEdge widgets selected/)).toHaveCount(0);
        await page.getByText("Terms and refunds").click();
        await expect(page.getByText(/payments except £5/)).toBeVisible();
        // Deployed runs must never create customer records.
        if (test.info().project.name !== "local") return;
        await click("Submit for approval");
        await expect(page.getByRole("heading", {name: "Under approval"})).toBeVisible();
        await expect(page.getByText(/Start my website/)).toHaveCount(0);
        const download = page.waitForEvent("download");
        await click("Download PDF");
        const file = await readFile(await (await download).path());
        expect(file.subarray(0, 5).toString()).toBe("%PDF-");
        await page.keyboard.press("Escape");
        await expect(dialog).toBeHidden();
        await page.reload();
        await click("Under approval · View quote");
        await click("Refresh status");
        await expect(page.getByText(expected)).toBeVisible();
        await expect(page.getByText("Garden design")).toBeVisible();
    });
}

test("approval enables checkout at the saved price", async ({page}) => {
    await page.addInitScript(() => localStorage.setItem("reactedge.websitequote.active", "test-token"));
    const record = {
        id: "sample", config: contract, status: "approved", due: 3000,
        brief: {purpose: "Bakery", problem: "Show menu", palette: "Clay", email: "hello@example.com", extras: []},
    };
    await page.route("**/websitequote/quotes", route => route.fulfill({json: record}));
    await page.route("**/websitequote/quotes/checkout", route => route.fulfill({json: {url: "https://checkout.stripe.com/test"}}));
    await page.route("https://checkout.stripe.com/test", route => route.fulfill({body: "Test checkout"}));
    await page.goto("/?reactedge_debug=eager");
    await page.getByText("Approved · View quote").click();
    await page.getByText("Start my website now · Pay £30").click();
    await expect(page).toHaveURL("https://checkout.stripe.com/test");
});
