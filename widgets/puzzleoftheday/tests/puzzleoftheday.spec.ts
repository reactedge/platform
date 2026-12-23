import { expect, test, type Locator, type Page, type Route } from "@playwright/test";

const today = { word: "ALLÉE", clue: "Path", hint: "A tree-lined walkway." };
const tomorrow = { word: "PAPILLON", clue: "Butterfly", hint: "It starts life as a caterpillar." };
const data = { title: "A little French" };
const integration = { requires: ["puzzleofthedayApi"] };
const baseUrl = "https://example.test/games";

let widget: Locator;
let tiles: Locator;
let slots: Locator;
let check: Locator;

// In Los Angeles it is still 13 December when the UTC date is already the 14th.
test.use({ timezoneId: "America/Los_Angeles" });

async function respond(route: Route) {
    const url = route.request().url();
    if (url === baseUrl + "/puzzle?date=2026-12-13") return route.fulfill({ json: today });
    if (url === baseUrl + "/puzzle?date=2026-12-14") return route.fulfill({ json: tomorrow });
    await route.abort();
}

async function visit(page: Page, handler: (route: Route) => Promise<void>, translations?: Record<string, string>) {
    await page.clock.install({ time: new Date("2026-12-14T07:30:00Z") });
    await page.route("**/default.json*", route => route.fulfill({ json: { data, integration, translations } }));
    await page.route("**/reactedge-runtime.json*", route => route.fulfill({
        json: { integrations: { puzzleofthedayApi: { baseUrl: baseUrl + "/" } } },
    }));
    await page.route(baseUrl + "/**", handler);
    await page.goto("/?reactedge_debug=eager");
    widget = page.locator("puzzleoftheday-widget").first();
    tiles = widget.locator(".bank").getByRole("button");
    slots = widget.locator(".slots").getByRole("button");
    check = button("Check answer");
}

async function openPuzzle(page: Page, translations?: Record<string, string>) {
    await visit(page, respond, translations);
    await expect(widget.getByText(today.clue, { exact: true })).toBeVisible();
}

function button(name: string) {
    return widget.getByRole("button", { name, exact: true });
}

function available(letter: string) {
    return widget.getByRole("button", { name: letter, exact: true, disabled: false }).first();
}

async function spell(word: string) {
    for (const letter of word) await available(letter).click();
}

async function solve() {
    await spell(today.word);
    await check.click();
    await expect(widget.getByRole("heading", { name: "Bravo!" })).toBeVisible();
}

test.describe("Daily puzzle", () => {
    test.beforeEach(async ({ page }) => {
        await openPuzzle(page);
    });

    test("Show the configured puzzle title, local date, daily clue and shuffled letters.", async () => {
        await expect(widget.getByRole("heading", { name: data.title })).toBeVisible();
        await expect(widget.locator("time")).toBeVisible();
        await expect(widget.locator("time")).toHaveAttribute("datetime", "2026-12-13");
        await expect(widget.getByText("Arrange the letters to match the clue.")).toBeVisible();
        const letters = await tiles.allTextContents();
        expect(letters.join("")).not.toBe(today.word);
        expect(letters.sort()).toEqual([...today.word].sort());
    });

    test("Fill answer slots with selected tiles, including repeated and accented letters.", async () => {
        await spell(today.word);
        await expect(slots).toHaveText([...today.word]);
        await expect(tiles.and(widget.locator(":enabled"))).toHaveCount(0);
    });

    test("Return a selected letter to the bank by choosing its answer slot.", async () => {
        await spell("AÉ");
        await expect(button("É")).toBeDisabled();
        await button("Remove É").click();
        await expect(button("É")).toBeEnabled();
        await expect(slots.first()).toHaveText("A");
        await expect(slots.nth(1)).toBeDisabled();
    });

    test("Undo the last letter without clearing earlier selections.", async () => {
        await spell("ALE");
        await button("Undo").click();
        await expect(slots.first()).toHaveText("A");
        await expect(slots.nth(1)).toHaveText("L");
        await expect(button("E")).toBeEnabled();
    });

    test("Clear the entire answer to start again.", async () => {
        await spell("ALL");
        await button("Clear").click();
        await expect(slots.and(widget.locator(":enabled"))).toHaveCount(0);
        await expect(tiles.and(widget.locator(":enabled"))).toHaveCount(today.word.length);
        await expect(button("Undo")).toBeDisabled();
    });

    test("Reveal a hint for the current word on request.", async () => {
        const hint = widget.getByText(today.hint);
        await expect(hint).toBeHidden();
        await button("Hint").click();
        await expect(hint).toBeVisible();
        await expect(button("Hint")).toHaveAttribute("aria-expanded", "true");
    });

    test("Allow checking only a complete answer.", async () => {
        await expect(check).toBeDisabled();
        await spell("ALLÉ");
        await expect(check).toBeDisabled();
        await spell("E");
        await expect(check).toBeEnabled();
        await button("Undo").click();
        await expect(check).toBeDisabled();
    });

    test("Explain an incorrect answer and allow another attempt.", async () => {
        await spell("ALLEÉ");
        await check.click();
        await expect(widget.getByRole("status")).toHaveText("Not quite. Try again.");
        await button("Clear").click();
        await solve();
    });

    test("Celebrate a correct answer with the word, meaning and an invitation to return tomorrow.", async () => {
        await solve();
        await expect(widget.locator(".solution")).toContainText(today.word);
        await expect(widget.locator(".solution")).toContainText(today.clue);
        await expect(widget.getByText("Come back tomorrow for a new puzzle.")).toBeVisible();
    });

    test("Remember a solved puzzle across visits on the same day when storage is available.", async ({ page }) => {
        await solve();
        await page.reload();
        await expect(widget.getByRole("heading", { name: "Bravo!" })).toBeVisible();
        await expect(widget.locator(".solution")).toContainText(today.word);
        await expect(check).toBeHidden();
    });

    test("Request the new local date’s puzzle at midnight.", async ({ page }) => {
        await solve();
        await page.clock.fastForward("00:31:00");
        await expect(widget.locator("time")).toHaveAttribute("datetime", "2026-12-14");
        await expect(widget.getByText(tomorrow.clue, { exact: true })).toBeVisible();
        await expect(tiles).toHaveCount(tomorrow.word.length);
        await expect(check).toBeDisabled();
    });

    test("Support keyboard play with named controls.", async ({ page }) => {
        await page.keyboard.press("Tab");
        await expect(tiles.first()).toBeFocused();
        const letter = await tiles.first().innerText();
        await page.keyboard.press("Enter");
        await button(`Remove ${letter}`).press("Space");
        await expect(tiles.first()).toBeEnabled();
        for (const character of today.word) await available(character).press("Enter");
        await check.press("Enter");
        await expect(widget.getByRole("heading", { name: "Bravo!" })).toBeVisible();
    });

    test("Keep the puzzle usable in narrow spaces.", async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 640 });
        await page.clock.fastForward("00:31:00");
        await expect(tiles).toHaveCount(tomorrow.word.length);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
        await spell(tomorrow.word);
        await check.click();
        await expect(widget.getByRole("heading", { name: "Bravo!" })).toBeVisible();
    });
});

test("Keep the puzzle playable when browser storage is unavailable.", async ({ page }) => {
    await page.addInitScript(() => {
        Object.defineProperty(window, "localStorage", {
            get() { throw new DOMException("Storage unavailable", "SecurityError"); },
        });
    });
    await openPuzzle(page);
    await solve();
});

test("Show translated instructions and feedback with fallback text for missing translations.", async ({ page }) => {
    await openPuzzle(page, {
        "Arrange the letters to match the clue.": "Remettez les lettres dans l’ordre.",
        "Check answer": "Vérifier",
        "Not quite. Try again.": "Encore un effort !",
    });
    await expect(widget.getByText("Remettez les lettres dans l’ordre.")).toBeVisible();
    await expect(button("Hint")).toBeVisible();
    await spell("ALLEÉ");
    await button("Vérifier").click();
    await expect(widget.getByRole("status")).toHaveText("Encore un effort !");
});

test("Show a loading status while waiting for the configured puzzle service.", async ({ page }) => {
    let release!: () => void;
    const pending = new Promise<void>(resolve => { release = resolve; });
    await visit(page, async route => {
        await pending;
        await respond(route);
    });
    try {
        await expect(widget.getByRole("status")).toHaveText("Loading today’s puzzle…");
    } finally {
        release();
    }
    await expect(tiles).toHaveCount(today.word.length);
});

test("Allow visitors to retry when the puzzle service fails or returns invalid data.", async ({ page }) => {
    let attempts = 0;
    await visit(page, async route => {
        attempts++;
        if (attempts === 1) return route.fulfill({ status: 503 });
        if (attempts === 2) return route.fulfill({ json: { ...today, word: "" } });
        await respond(route);
    });
    for (let attempt = 0; attempt < 2; attempt++) {
        await expect(widget.getByRole("alert")).toBeVisible();
        await button("Retry").click();
    }
    await solve();
    expect(attempts).toBe(3);
});
