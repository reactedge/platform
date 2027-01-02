import { openEditor, readJsonLd } from "./contractFixtures.ts";
import { expect, test } from "@playwright/test";
import contract from "../public/page-home.json" with { type: "json" };

const { title, description } = contract.data.structured.initialContent;
const expected = { "@context": "https://schema.org", "@type": "WebPage", name: title, description };

test("Render homepage metadata as WebPage JSON-LD without an empty image.", async ({ page }) => {
    expect(await readJsonLd(page, "page-home")).toEqual(expected);
});

test("Preview and save homepage metadata with or without a social sharing image.", async ({ page }) => {
    const savedContent = await openEditor(page, "page-home");
    await expect(page.getByRole("heading", { name: contract.data.title })).toBeVisible();
    await expect(page.getByLabel("Page title")).toHaveValue(title);
    await expect(page.getByLabel("Meta description")).toHaveValue(description);
    const image = page.getByLabel("Social sharing image URL");
    const save = page.getByRole("button", { name: "Save source" });
    for (const value of ["", "https://reactedge.net/home.png"]) {
        await image.fill(value);
        expect(JSON.parse(await page.locator("pre").innerText())).toEqual(value ? { ...expected, image: value } : expected);
        await save.click();
        await expect(page.getByRole("status")).toContainText("Source saved");
        expect(savedContent()).toEqual({ title, description, image: value });
        await page.reload();
        await expect(image).toHaveValue(value);
    }
});
