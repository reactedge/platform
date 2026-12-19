import {expect, test, type Locator} from "@playwright/test";
import contract from "../public/default.json" with {type: "json"};
import {readFile} from "node:fs/promises";

test.describe("Website quote options", () => {
    let dialog: Locator;

    test.beforeEach(async ({page}) => {
        await page.goto("/?reactedge_debug=eager");
        const widget = page.locator("websitequote-widget").first();
        await expect(widget).toBeVisible();
        await widget.getByRole("button", {name: "Get my website quote"}).click();
        dialog = widget.getByRole("dialog");
        await expect(dialog).toBeVisible();
        await dialog.getByLabel("What is the purpose").fill("Garden design");
        await dialog.getByLabel("Email for project").fill("client@example.com");
        await dialog.getByLabel("What problem").fill("Show previous projects");
        await dialog.getByLabel("Choose a starting point").selectOption("florist");
    });

    test("Switching between a template and a custom website brief preserves both drafts", async () => {
        const choice = dialog.getByLabel("Choose a starting point");
        const brief = dialog.getByLabel("Edit your website brief");
        await expect(brief).toHaveValue(/Home, Privacy and Contact/);
        await brief.fill("An edited florist design");
        await choice.selectOption("custom");
        await expect(brief).toHaveValue("");
        await brief.fill("My own design");
        await choice.selectOption("florist");
        await expect(brief).toHaveValue("An edited florist design");
        await choice.selectOption("custom");
        await expect(brief).toHaveValue("My own design");
    });

    test("A custom website palette adds a charge and choosing a preset removes it", async () => {
        await dialog.getByRole("button", {name: "Continue"}).click();
        const total = dialog.locator(".total strong");
        await expect(total).toHaveText("£30");
        await dialog.getByLabel("Other").check();
        await expect(total).toHaveText("£35");
        await expect(dialog.getByRole("link", {name: /Coolors/})).toHaveAttribute("href", "https://coolors.co/generate");
        await dialog.getByLabel("Coast").check();
        await expect(dialog.getByLabel("Paste the palette")).toHaveCount(0);
        await expect(total).toHaveText("£30");
    });

    async function showExtras() {
        const next = dialog.getByRole("button", {name: "Continue"});
        await next.click();
        await next.click();
    }

    test("The website quote discounts widgets and source access while charging full annual hosting", async () => {
        await showExtras();
        const total = dialog.locator(".total strong");
        await dialog.getByLabel("Region map").check();
        await expect(total).toHaveText("£45");
        await dialog.getByLabel("Access the source").check();
        await expect(total).toHaveText("£55");
        await dialog.getByLabel("Include hosting").check();
        await expect(total).toHaveText("£91");
        await expect(dialog.getByText("Hosting renews at £36 per year.")).toBeVisible();
        await dialog.getByLabel("Region map").uncheck();
        await expect(total).toHaveText("£76");
    });

    test("Website hosting requires confirmation of the current domain before review", async () => {
        await showExtras();
        await dialog.getByLabel("Include hosting").check();
        const review = dialog.getByRole("button", {name: "Review quote"});
        const domain = dialog.getByLabel("Domain without");
        const confirm = dialog.getByRole("checkbox", {name: /I confirm/});
        await domain.fill("invalid");
        await review.click();
        await expect(domain).toBeFocused();
        await domain.fill("example.com");
        await confirm.check();
        await domain.fill("example.org");
        await expect(confirm).not.toBeChecked();
        await review.click();
        await expect(confirm).toBeFocused();
        await confirm.check();
        await review.click();
        await expect(dialog.getByText("example.org · billed annually")).toBeVisible();
    });
});

for (const {width, customBrief, title} of [
    {width: 375, customBrief: true, title: "Visitors can submit a custom website brief and download the pending quote as a PDF"},
    {width: 1200, customBrief: false, title: "Visitors can submit an edited website template and download the pending quote as a PDF"},
]) {
    test(title, async ({page}) => {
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
        if (customBrief) await startingPoint.selectOption("custom");
        const expected = customBrief ? custom : edited;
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

test("An approved website quote opens checkout for the saved amount", async ({page}) => {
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
