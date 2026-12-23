import {expect, test, type Page} from "@playwright/test";
import contract from "../public/default.json" with {type: "json"};

const labels = ["A. To get all dressed up", "B. To arrive late", "C. To make a toast"];

async function openPuzzle(page: Page, translations?: Record<string, string>) {
    if (translations) {
        await page.route("**/default.json*", route => route.fulfill({json: {...contract, translations}}));
    }
    await page.goto("/?reactedge_debug=eager");
    const card = page.getByRole("article", {name: contract.data.title});
    await expect(card).toBeVisible();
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
