import {expect, test, type Locator, type Page} from "@playwright/test";
import {readFile} from "node:fs/promises";
import contract from "../public/default.json" with {type: "json"};

const purpose = "Garden design";
const problem = "Show previous projects";
const email = "client@example.com";
const custom = "Centred headings with softly rounded corners.";
const colours = "#ffffff #222222";
const terms = "https://example.test/website-terms";
const endpoint = "**/websitequote/quotes";
const token = "test-quote-token";

let widget: Locator;
let dialog: Locator;
let choice: Locator;
let brief: Locator;
let receipt: Locator;
let total: Locator;

test.beforeEach(async ({page}) => {
    await page.route("**/default.json*", route => route.fulfill({
        json: {...contract, data: {...contract.data, termsUrl: terms}},
    }));
    await page.goto("/?reactedge_debug=eager");
    widget = page.locator("websitequote-widget").first();
    await expect(widget).toBeVisible();
    dialog = widget.getByRole("dialog");
    choice = dialog.getByLabel("Choose a starting point");
    brief = dialog.getByLabel("Edit your website brief");
    receipt = dialog.getByRole("complementary", {name: "Price breakdown"});
    total = receipt.locator(".total strong");
});

function button(name: string) {
    return dialog.getByRole("button", {name, exact: true});
}

function line(label: string) {
    return receipt.getByRole("listitem").filter({hasText: label});
}

async function start() {
    await widget.getByRole("button", {name: "Get my website quote"}).click();
    await expect(dialog).toBeVisible();
    await dialog.getByLabel("What is the purpose").fill(purpose);
    await dialog.getByLabel("What problem").fill(problem);
    await dialog.getByLabel("Email for project").fill(email);
    await choice.selectOption("custom");
    await expect(brief).toHaveValue("");
    await brief.fill(custom);
}

async function showExtras() {
    await button("Continue").click();
    await button("Continue").click();
}

async function review() {
    await showExtras();
    await button("Review quote").click();
}

test("Display the title and starting website price defined in the contract, including any applicable discount.", async () => {
    await expect(widget.getByRole("heading", {name: contract.data.title})).toBeVisible();
    await expect(widget.getByText(/website from £30/)).toBeVisible();
    await start();
    await expect(line("One-page static website")).toContainText("£150");
    await expect(line("80% launch discount")).toContainText("−£120");
    await expect(total).toHaveText("£30");
});

test.describe("Project requirements", () => {
    test.beforeEach(start);

    test("Allow visitors to describe the purpose of their website and the problem it should solve.", async () => {
        await review();
        await expect(dialog.getByText(purpose, {exact: true})).toBeVisible();
        await expect(dialog.getByText(problem, {exact: true})).toBeVisible();
    });

    test("Allow visitors to provide an email address for project correspondence.", async () => {
        const address = dialog.getByLabel("Email for project");
        await address.fill("invalid");
        await button("Continue").click();
        await expect(address).toBeFocused();
        await address.fill(email);
        await review();
        await expect(dialog.getByText(email)).toBeVisible();
    });

    test("Allow visitors to select and customise a predefined website brief.", async () => {
        await choice.selectOption("florist");
        await expect(brief).toHaveValue(/Home, Privacy and Contact/);
        const edited = await brief.inputValue() + " Keep the headings short.";
        await brief.fill(edited);
        await review();
        await expect(dialog.getByText(edited)).toBeVisible();
    });

    test("Allow visitors to create their own website brief from scratch.", async () => {
        await expect(choice).toHaveValue("custom");
        await review();
        await expect(dialog.getByText(custom, {exact: true})).toBeVisible();
    });

    test("Preserve individual drafts when switching between predefined and custom website briefs.", async () => {
        await choice.selectOption("florist");
        await brief.fill("An edited florist design");
        await choice.selectOption("services");
        await brief.fill("A garden design studio");
        await choice.selectOption("custom");
        await expect(brief).toHaveValue(custom);
        await choice.selectOption("florist");
        await expect(brief).toHaveValue("An edited florist design");
        await choice.selectOption("services");
        await expect(brief).toHaveValue("A garden design studio");
    });

    test("Allow visitors to select a predefined colour palette at no additional cost.", async () => {
        await button("Continue").click();
        for (const name of ["Coast", "Clay", "Heather", "Woodland"]) {
            const palette = dialog.getByLabel(name);
            await palette.check();
            await expect(palette).toBeChecked();
            await expect(line("Custom palette")).toHaveCount(0);
            await expect(total).toHaveText("£30");
        }
    });

    test("Allow visitors to specify custom colours for the additional price defined in the contract.", async () => {
        await button("Continue").click();
        await dialog.getByLabel("Other").check();
        await expect(total).toHaveText("£35");
        await expect(line("Custom palette")).toContainText("£25");
        await expect(dialog.getByRole("link", {name: /Coolors/})).toHaveAttribute("href", "https://coolors.co/generate");
        const field = dialog.getByLabel("Paste the palette");
        await field.fill(colours);
        await button("Continue").click();
        await button("Review quote").click();
        await expect(dialog.getByText(colours)).toBeVisible();
        await button("Back").click();
        await button("Back").click();
        await dialog.getByLabel("Coast").check();
        await expect(field).toHaveCount(0);
        await expect(total).toHaveText("£30");
    });
});

test.describe("Features and pricing", () => {
    test.beforeEach(async () => {
        await start();
        await showExtras();
    });

    test("Allow visitors to select optional ReactEdge features and view their individual prices.", async () => {
        const options = [
            ["Unique selling points (USP)", 25], ["Promotional banner", 25],
            ["Region map", 75], ["Google reviews", 50], ["Contact form", 50],
        ] as const;
        for (const [label, price] of options) {
            const feature = dialog.getByLabel(label);
            await expect(feature).toHaveAccessibleName(`${label} +£${price * (100 - contract.settings.discountPercent) / 100}`);
            await feature.check();
            await expect(line(label)).toContainText("£" + price);
        }
        // £150 base plus £225 in features, with the 80% launch discount.
        await expect(total).toHaveText("£75");
    });

    test("Allow visitors to include annual hosting at the price and specification defined in the contract.", async () => {
        await expect(dialog.getByText(contract.data.hostingSpec)).toBeVisible();
        await dialog.getByLabel("Include hosting").check();
        await expect(line("Hosting · first year")).toContainText("£36");
        await expect(total).toHaveText("£66");
    });

    test("Require visitors to provide and confirm their registered domain when hosting is selected.", async () => {
        await dialog.getByLabel("Include hosting").check();
        const reviewButton = button("Review quote");
        const domain = dialog.getByLabel("Domain without");
        const confirm = dialog.getByRole("checkbox", {name: /I confirm/});
        await reviewButton.click();
        await expect(domain).toBeFocused();
        await domain.fill("invalid");
        await reviewButton.click();
        await expect(domain).toBeFocused();
        await domain.fill("example.com");
        await confirm.check();
        await domain.fill("example.org");
        await expect(confirm).not.toBeChecked();
        await reviewButton.click();
        await expect(confirm).toBeFocused();
        await confirm.check();
        await reviewButton.click();
        await expect(dialog.getByText("example.org · billed annually")).toBeVisible();
    });

    test("Allow visitors to include source code access at the price defined in the contract.", async () => {
        await dialog.getByLabel("Access the source").check();
        await expect(line("Source code access")).toContainText("£50");
        await expect(total).toHaveText("£40");
        await button("Review quote").click();
        await expect(dialog.getByText("Included", {exact: true})).toBeVisible();
    });

    test("Update the itemised quote and total price whenever visitors change their selections.", async () => {
        await expect(total).toHaveText("£30");
        await dialog.getByLabel("Region map").check();
        await expect(line("Region map")).toContainText("£75");
        await expect(total).toHaveText("£45");
        await dialog.getByLabel("Access the source").check();
        await expect(total).toHaveText("£55");
        await dialog.getByLabel("Include hosting").check();
        await expect(total).toHaveText("£91");
        await dialog.getByLabel("Region map").uncheck();
        await expect(line("Region map")).toHaveCount(0);
        await expect(total).toHaveText("£76");
    });

    test("Apply the discount defined in the contract to website development and selected extras, excluding hosting.", async () => {
        await dialog.getByLabel("Region map").check();
        await dialog.getByLabel("Access the source").check();
        await expect(line("80% launch discount")).toContainText("−£220");
        await dialog.getByLabel("Include hosting").check();
        await expect(line("80% launch discount")).toContainText("−£220");
        await expect(line("Hosting · first year")).toContainText("£36");
        await expect(total).toHaveText("£91");
    });

    test("Display the applicable terms, refund conditions and annual hosting renewal costs.", async () => {
        await dialog.getByLabel("Include hosting").check();
        await expect(receipt.getByText("Hosting renews at £36 per year.")).toBeVisible();
        await receipt.getByText("Terms and refunds").click();
        await expect(receipt.getByText(/refund payments except £5/)).toBeVisible();
        await expect(receipt.getByText(/Hosting charges are non-refundable for errors/)).toBeVisible();
        await expect(receipt.getByRole("link", {name: /Full terms/})).toHaveAttribute("href", terms);
    });

    test("Allow visitors to review and amend their website requirements before submitting the quote.", async () => {
        await dialog.getByLabel("Region map").check();
        await button("Review quote").click();
        await expect(dialog.getByText(custom)).toBeVisible();
        await expect(line("Region map")).toBeVisible();
        await button("Back").click();
        await dialog.getByLabel("Region map").uncheck();
        await button("Back").click();
        await button("Back").click();
        await brief.fill("Add a gallery of completed gardens.");
        await review();
        await expect(dialog.getByText("Add a gallery of completed gardens.")).toBeVisible();
        await expect(line("Region map")).toHaveCount(0);
        await expect(total).toHaveText("£30");
        await expect(dialog.getByText(/Prompt 2|ReactEdge integration|No ReactEdge widgets selected/)).toHaveCount(0);
    });
});

const submittedBrief = {
    purpose, problem, email, designPrompt: custom, colours, palette: "Other",
    extras: ["regionmap"], hosting: false, confirmed: false, domain: "", code: true,
};

async function prepareSubmission() {
    await start();
    await button("Continue").click();
    await dialog.getByLabel("Other").check();
    await dialog.getByLabel("Paste the palette").fill(colours);
    await button("Continue").click();
    await dialog.getByLabel("Region map").check();
    await dialog.getByLabel("Access the source").check();
    await expect(total).toHaveText("£60");
    await button("Review quote").click();
}

async function submitQuote(page: Page) {
    const response = page.waitForResponse(response =>
        response.url().endsWith("/websitequote/quotes") && response.request().method() === "POST");
    await button("Submit for approval").click();
    const saved = await response;
    expect(saved.status()).toBe(201);
    await expect(dialog.getByRole("heading", {name: "Under approval"})).toBeVisible();
    return saved;
}

test.describe("Isolated quote service", () => {
    test.beforeEach(async () => {
        test.skip(test.info().project.name !== "local", "Only submit to the platform's temporary quote database.");
        await prepareSubmission();
    });

    test("Allow visitors to submit their completed project brief and estimated price for approval.", async ({page}) => {
        const response = await submitQuote(page);
        expect(response.request().postDataJSON()).toEqual({brief: submittedBrief, total: 6000});
        expect(await response.json()).toMatchObject({project: {brief: submittedBrief, due: 6000, status: "pending"}});
        await expect(dialog.getByText(/Start my website/)).toHaveCount(0);
    });

    test("Display the project reference and current status returned by the quote service.", async ({page}) => {
        const response = await submitQuote(page);
        const {project} = await response.json();
        expect(project.id).toBeTruthy();
        expect(project.status).toBe("pending");
        await expect(dialog.getByText("Reference " + project.id)).toBeVisible();
        await expect(dialog.getByRole("heading", {name: "Under approval"})).toBeVisible();
    });

    test("Allow visitors to download their submitted quote as a PDF.", async ({page}) => {
        for (const width of [375, 1200]) {
            await test.step(width === 375 ? "Custom brief on mobile" : "Edited template on desktop", async () => {
                await page.setViewportSize({width, height: 800});
                if (width === 1200) {
                    await page.evaluate(() => localStorage.removeItem("reactedge.websitequote.active"));
                    await page.reload();
                    await start();
                    await choice.selectOption("florist");
                    const edited = await brief.inputValue() + " Keep the headings short.";
                    await brief.fill(edited);
                    await review();
                    await expect(dialog.getByText(edited)).toBeVisible();
                }
                expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
                const {project} = await (await submitQuote(page)).json();
                const download = page.waitForEvent("download");
                await button("Download PDF").click();
                const file = await download;
                expect(file.suggestedFilename()).toBe("website-" + project.id + ".pdf");
                const bytes = await readFile(await file.path());
                expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");
                expect(bytes.toString("latin1").trimEnd()).toMatch(/%%EOF$/);
            });
        }
    });

    test("Allow visitors to reopen their submitted quote from the same browser.", async ({page}) => {
        const {project} = await (await submitQuote(page)).json();
        await page.keyboard.press("Escape");
        await expect(dialog).toBeHidden();
        await page.reload();
        await widget.getByRole("button", {name: "Under approval · View quote"}).click();
        await expect(dialog.getByText("Reference " + project.id)).toBeVisible();
        await expect(dialog.getByText(custom)).toBeVisible();
        await expect(dialog.getByText(purpose, {exact: true})).toBeVisible();
        await expect(total).toHaveText("£60");
    });
});

async function pendingProject(page: Page, nextStatus: string) {
    const project = {id: "Q-123", config: contract, brief: submittedBrief, due: 6000, status: "pending"};
    await page.route(endpoint, route => {
        const request = route.request();
        if (request.method() === "POST") return route.fulfill({status: 201, json: {project, token}});
        expect(request.headers().authorization).toBe("Bearer " + token);
        return route.fulfill({json: {...project, status: nextStatus}});
    });
    await prepareSubmission();
    await submitQuote(page);
}

test("Allow visitors to refresh their project status.", async ({page}) => {
    await pendingProject(page, "approved");
    await button("Refresh status").click();
    await expect(dialog.getByRole("heading", {name: "Approved"})).toBeVisible();
    await expect(dialog.getByText("Reference Q-123")).toBeVisible();
});

test("Allow visitors to proceed to Stripe Checkout for the confirmed amount only when their quote has been approved.", async ({page}) => {
    const url = "https://checkout.stripe.com/test";
    const sessions: string[] = [];
    await page.route("**/websitequote/quotes/checkout", route => {
        const request = route.request();
        sessions.push(request.headers().authorization ?? "");
        expect(request.method()).toBe("POST");
        expect(request.postDataJSON()).toEqual({});
        return route.fulfill({json: {url}});
    });
    await page.route("https://checkout.stripe.com/**", route => route.fulfill({body: "Test checkout"}));
    await pendingProject(page, "approved");
    await expect(dialog.getByRole("button", {name: /Start my website/})).toHaveCount(0);
    await button("Refresh status").click();
    const pay = button("Start my website now · Pay £60");
    await expect(pay).toBeVisible();
    expect(sessions).toHaveLength(0);
    await pay.click();
    await expect(page).toHaveURL(url);
    expect(sessions).toEqual(["Bearer " + token]);
});

test("Inform visitors when a paid project requires further attention without requesting another payment.", async ({page}) => {
    await pendingProject(page, "blocked");
    await button("Refresh status").click();
    await expect(dialog.getByRole("heading", {name: "Paid · Build needs attention"})).toBeVisible();
    await expect(dialog.getByText(/No additional payment is required/)).toBeVisible();
    await expect(dialog.getByRole("button", {name: /Start my website|Pay £/})).toHaveCount(0);
});

test("Inform visitors when an operation fails and allow them to retry.", async ({page}) => {
    let attempts = 0;
    await page.route(endpoint, route => {
        attempts++;
        if (attempts === 1) return route.fulfill({status: 503, json: {error: "Service unavailable. Please try again."}});
        const project = {id: "Q-456", config: contract, brief: submittedBrief, due: 6000, status: "pending"};
        return route.fulfill({status: 201, json: {project, token}});
    });
    await prepareSubmission();
    await button("Submit for approval").click();
    await expect(dialog.getByRole("alert")).toContainText("Service unavailable");
    await expect(dialog.getByText(custom)).toBeVisible();
    const response = await submitQuote(page);
    expect(response.request().postDataJSON()).toEqual({brief: submittedBrief, total: 6000});
    await expect(dialog.getByRole("alert")).toHaveCount(0);
    expect(attempts).toBe(2);
});
