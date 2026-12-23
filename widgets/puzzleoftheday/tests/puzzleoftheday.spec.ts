import { expect, test, type Locator, type Page } from "@playwright/test";

const sample = { word: "BATEAU", clue: "Boat", hint: "The word ends with eau, the French word for water." };
const data = { title: "A little French" };

let widget: Locator;
let tiles: Locator;
let slots: Locator;
let check: Locator;

// In Los Angeles it is still 13 December when the UTC date is already the 14th.
test.use({ timezoneId: "America/Los_Angeles" });

async function openPuzzle(page: Page, translations?: Record<string, string>) {
    await page.clock.install({ time: new Date("2026-12-14T07:30:00Z") });
    const unexpected: string[] = [];
    await page.route(/\/(reactedge-runtime\.json|puzzle)(?:\?|$)/, route => {
        unexpected.push(route.request().url());
        return route.abort();
    });
    await page.route("**/default.json*", route => route.fulfill({ json: { data, translations } }));
    await page.goto("/?reactedge_debug=eager");
    widget = page.locator("puzzleoftheday-widget").first();
    tiles = widget.locator(".bank").getByRole("button");
    slots = widget.locator(".slots").getByRole("button");
    check = button("Check answer");
    await expect(widget.getByText(sample.clue, { exact: true })).toBeVisible();
    expect(unexpected).toEqual([]);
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
    await spell(sample.word);
    await check.click();
    await expect(widget.getByRole("heading", { name: "Bravo!" })).toBeVisible();
}

test.describe("Daily puzzle", () => {
    test.beforeEach(async ({ page }) => {
        await openPuzzle(page);
    });

    test("Show the configured puzzle title, local date, clue and scrambled letters.", async () => {
        await expect(widget.getByRole("heading", { name: data.title })).toBeVisible();
        await expect(widget.locator("time")).toBeVisible();
        await expect(widget.locator("time")).toHaveAttribute("datetime", "2026-12-13");
        await expect(widget.getByText("Arrange the letters to match the clue.")).toBeVisible();
        const letters = await tiles.allTextContents();
        expect(letters.join("")).not.toBe(sample.word);
        expect(letters.sort()).toEqual([...sample.word].sort());
    });

    test("Fill answer slots with selected tiles, including repeated letters.", async () => {
        await spell(sample.word);
        await expect(slots).toHaveText([...sample.word]);
        await expect(tiles.and(widget.locator(":enabled"))).toHaveCount(0);
    });

    test("Return a selected letter to the bank by choosing its answer slot.", async () => {
        await spell("AT");
        await expect(button("T")).toBeDisabled();
        await button("Remove T").click();
        await expect(button("T")).toBeEnabled();
        await expect(slots.first()).toHaveText("A");
        await expect(slots.nth(1)).toBeDisabled();
    });

    test("Undo the last letter without clearing earlier selections.", async () => {
        await spell("ATE");
        await button("Undo").click();
        await expect(slots.first()).toHaveText("A");
        await expect(slots.nth(1)).toHaveText("T");
        await expect(button("E")).toBeEnabled();
    });

    test("Clear the entire answer to start again.", async () => {
        await spell("AAT");
        await button("Clear").click();
        await expect(slots.and(widget.locator(":enabled"))).toHaveCount(0);
        await expect(tiles.and(widget.locator(":enabled"))).toHaveCount(sample.word.length);
        await expect(button("Undo")).toBeDisabled();
    });

    test("Reveal a hint for the current word on request.", async () => {
        const hint = widget.getByText(sample.hint);
        await expect(hint).toBeHidden();
        await button("Hint").click();
        await expect(hint).toBeVisible();
        await expect(button("Hint")).toHaveAttribute("aria-expanded", "true");
    });

    test("Allow checking only a complete answer.", async () => {
        await expect(check).toBeDisabled();
        await spell("BATEA");
        await expect(check).toBeDisabled();
        await spell("U");
        await expect(check).toBeEnabled();
        await button("Undo").click();
        await expect(check).toBeDisabled();
    });

    test("Explain an incorrect answer and allow another attempt.", async () => {
        await spell("BUETAA");
        await check.click();
        await expect(widget.getByRole("status")).toHaveText("Not quite. Try again.");
        await button("Clear").click();
        await solve();
    });

    test("Celebrate a correct answer with the word and its meaning.", async () => {
        await solve();
        await expect(widget.locator(".solution")).toContainText(sample.word);
        await expect(widget.locator(".solution")).toContainText(sample.clue);
    });

    test("Remember a solved puzzle across visits on the same day when storage is available.", async ({ page }) => {
        await solve();
        await page.reload();
        await expect(widget.getByRole("heading", { name: "Bravo!" })).toBeVisible();
        await expect(widget.locator(".solution")).toContainText(sample.word);
        await expect(check).toBeHidden();
    });

    test("Reset the board at local midnight.", async ({ page }) => {
        await solve();
        await page.clock.fastForward("00:31:00");
        await expect(widget.locator("time")).toHaveAttribute("datetime", "2026-12-14");
        await expect(widget.getByText(sample.clue, { exact: true })).toBeVisible();
        await expect(tiles).toHaveCount(sample.word.length);
        await expect(check).toBeDisabled();
    });

    test("Support keyboard play with named controls.", async ({ page }) => {
        await page.keyboard.press("Tab");
        await expect(tiles.first()).toBeFocused();
        const letter = await tiles.first().innerText();
        await page.keyboard.press("Enter");
        await button(`Remove ${letter}`).press("Space");
        await expect(tiles.first()).toBeEnabled();
        for (const character of sample.word) await available(character).press("Enter");
        await check.press("Enter");
        await expect(widget.getByRole("heading", { name: "Bravo!" })).toBeVisible();
    });

    test("Keep the puzzle usable in narrow spaces.", async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 640 });
        await expect(tiles).toHaveCount(sample.word.length);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
        await spell(sample.word);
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
    await spell("BUETAA");
    await button("Vérifier").click();
    await expect(widget.getByRole("status")).toHaveText("Encore un effort !");
});
