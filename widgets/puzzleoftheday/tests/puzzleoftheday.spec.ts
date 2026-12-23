import {expect, test, type Page, type Route} from "@playwright/test";
import contract from "../public/default.json" with {type: "json"};

const labels = ["A. To get all dressed up", "B. To arrive late", "C. To make a toast"];

const baseUrl = "https://games.example.test/cafe";
const firstUrl = baseUrl + "/puzzle?date=2026-12-23";
const first = {
    lines: ["Se mettre sur son", "trente-et-un"],
    choices: {A: "To get all dressed up", B: "To arrive late", C: "To make a toast"},
    correct: "A", feedback: "Correct! It means to get all dressed up.",
};

async function servePuzzle(route: Route) {
    const url = route.request().url();
    if (url === firstUrl) return route.fulfill({json: first});
    if (url === baseUrl + "/puzzle?date=2026-12-24") {
        return route.fulfill({json: {
            lines: ["Donner sa langue", "au chat"],
            choices: {A: "To tell a secret", B: "To give up guessing", C: "To feed a cat"},
            correct: "B", feedback: "Correct! It means to give up guessing.",
        }});
    }
    if (url === baseUrl + "/puzzle?date=2026-12-26") {
        return route.fulfill({json: {
            lines: ["Tomber dans", "les pommes"],
            choices: {A: "To go shopping", B: "To faint", C: "To pick apples"},
            correct: "B", feedback: "Correct! It means to faint.",
        }});
    }
    await route.abort();
}

// The first local date is still 23 December when UTC is already on the 24th.
test.use({timezoneId: "America/Los_Angeles"});

test.beforeEach(async ({page}) => {
    await page.route("**/reactedge-runtime.json*", route => route.fulfill({
        json: {integrations: {puzzleofthedayApi: {baseUrl: baseUrl + "/"}}},
    }));
    await page.route(baseUrl + "/**", servePuzzle);
    await page.clock.install({time: new Date("2026-12-24T07:30:00Z")});
});

async function openPuzzle(page: Page, translations?: Record<string, string>) {
    if (translations) {
        await page.route("**/default.json*", route => route.fulfill({json: {...contract, translations}}));
    }
    await page.goto("/?reactedge_debug=eager");
    const card = page.getByRole("article", {name: contract.data.title});
    await expect(card.getByRole("button")).toHaveCount(3);
    return {card, answers: card.getByRole("button"), feedback: card.getByRole("status")};
}

test("Show the configured title, French idiom, question and three labelled answers.", async ({page}) => {
    const {card, answers, feedback} = await openPuzzle(page);
    await expect(card.getByRole("heading")).toHaveText(contract.data.title);
    await expect(card.locator('[lang="fr"]')).toHaveText("Se mettre sur son trente-et-un");
    await expect(card.getByText("What does it mean?")).toBeVisible();
    await expect(answers).toHaveText(labels);
    await expect(feedback).toHaveText("Reply with A, B or C");
    const dimensions = await card.evaluate(async element => {
        const image = new Image();
        image.src = getComputedStyle(element).backgroundImage.slice(5, -2);
        await image.decode();
        return [image.naturalWidth, image.naturalHeight];
    });
    expect(dimensions).toEqual([1122, 1402]);
});

test("Request the puzzle for the visitor’s local calendar date from the configured service.", async ({page}) => {
    const requests: string[] = [];
    page.on("request", request => {
        if (request.url().startsWith(baseUrl)) requests.push(request.url());
    });
    const {answers} = await openPuzzle(page);
    await answers.last().click();
    await answers.first().click();
    expect(requests).toEqual([firstUrl]);
});

test("Show a loading status while waiting for the puzzle.", async ({page}) => {
    let release!: () => void;
    const pending = new Promise<void>(resolve => { release = resolve; });
    await page.route(firstUrl, async route => {
        await pending;
        await servePuzzle(route);
    });
    await page.goto("/");
    try {
        await expect(page.getByRole("status")).toHaveText("Loading today’s puzzle…");
        await expect(page.getByRole("button")).toHaveCount(0);
    } finally {
        release();
    }
    await expect(page.getByRole("button")).toHaveText(labels);
});

test("Allow visitors to retry if the puzzle request fails or returns invalid data.", async ({page}) => {
    let attempt = 0;
    await page.route(firstUrl, async route => {
        attempt++;
        if (attempt === 1) return route.fulfill({status: 503});
        if (attempt === 2) return route.fulfill({json: {...first, correct: "X"}});
        await servePuzzle(route);
    });
    await page.goto("/");
    for (let count = 0; count < 2; count++) {
        await expect(page.getByRole("alert")).toHaveText("Could not load today’s puzzle.");
        await page.getByRole("button", {name: "Retry"}).click();
    }
    await expect(page.getByRole("button")).toHaveText(labels);
    expect(attempt).toBe(3);
});

test("Reset the answer at local midnight and show the current puzzle when the page becomes visible again.", async ({page}) => {
    const {card, answers, feedback} = await openPuzzle(page);
    await answers.first().click();
    await expect(answers.first()).toBeDisabled();
    await page.clock.fastForward("00:31:00");
    await expect(card.locator('[lang="fr"]')).toHaveText("Donner sa langue au chat");
    await expect(feedback).toHaveText("Reply with A, B or C");
    await expect(answers.first()).toBeEnabled();
    await answers.nth(1).click();
    await expect(feedback).toHaveText("Correct! It means to give up guessing.");

    await page.clock.setSystemTime(new Date("2026-12-26T20:00:00Z"));
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    await expect(card.locator('[lang="fr"]')).toHaveText("Tomber dans les pommes");
});

test("Invite visitors to try again after an incorrect answer.", async ({page}) => {
    const {answers, feedback} = await openPuzzle(page);
    for (const index of [1, 2]) {
        await answers.nth(index).click();
        await expect(feedback).toHaveText("Not quite. Try again.");
        await expect(answers.nth(index)).toHaveAttribute("data-result", "incorrect");
    }
    await answers.first().click();
    await expect(feedback).toContainText("Correct!");
    await expect(answers.last()).not.toHaveAttribute("data-result", "incorrect");
});

test("Confirm the correct meaning while keeping all choices visible.", async ({page}) => {
    const {answers, feedback} = await openPuzzle(page);
    await answers.first().click();
    await expect(feedback).toHaveText("Correct! It means to get all dressed up.");
    await expect(answers.first()).toHaveAttribute("data-result", "correct");
    await expect(answers).toHaveText(labels);
    for (const answer of await answers.all()) {
        await expect(answer).toBeVisible();
        await expect(answer).toBeDisabled();
    }
});

test("Allow visitors to choose an answer with the keyboard.", async ({page}) => {
    const {answers, feedback} = await openPuzzle(page);
    await page.keyboard.press("Tab");
    await expect(answers.first()).toBeFocused();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Space");
    await expect(feedback).toContainText("Try again");
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Enter");
    await expect(feedback).toContainText("Correct!");
});

test("Keep the puzzle usable in narrow spaces.", async ({page}) => {
    await page.setViewportSize({width: 320, height: 640});
    const {answers, feedback} = await openPuzzle(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    for (const answer of await answers.all()) {
        await expect(answer).toBeInViewport();
        expect(await answer.evaluate(node => node.clientHeight)).toBeGreaterThanOrEqual(36);
    }
    await answers.first().click();
    await expect(feedback).toContainText("Correct!");
});

test("Show translated questions and feedback with fallback text for missing translations.", async ({page}) => {
    const {card, answers, feedback} = await openPuzzle(page, {
        "What does it mean?": "Que signifie cette expression ?",
        "Not quite. Try again.": "Essaie encore !",
    });
    await expect(card.getByText("Que signifie cette expression ?")).toBeVisible();
    await expect(answers).toHaveText(labels);
    await answers.last().click();
    await expect(feedback).toHaveText("Essaie encore !");
});
