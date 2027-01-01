import { expect, test } from "@playwright/test";
import { openEditor, readJsonLd } from "./contractFixtures.ts";
import contract from "../public/page-privacy.json" with { type: "json" };

const { initialContent } = contract.data.structured;

test("Render the privacy notice as WebPage JSON-LD without an empty image.", async ({ page }) => {
    expect(await readJsonLd(page, "page-privacy")).toEqual({
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: "Privacy Notice",
        description: initialContent.description,
    });
});

test("Save and reload the privacy page description independently of other pages.", async ({ page }) => {
    const savedContent = await openEditor(page, "page-privacy");
    await expect(page.getByRole("heading", { name: "Privacy page metadata" })).toBeVisible();
    await expect(page.getByLabel("Page title")).toHaveValue(initialContent.title);
    const field = page.getByLabel("Meta description");
    await expect(field).toHaveValue(initialContent.description);
    const description = "How Poppy & Fern handles your enquiries.";
    await field.fill(description);
    await page.getByRole("button", { name: "Save source" }).click();
    await expect(page.getByRole("status")).toContainText("Source saved");
    expect(savedContent()).toEqual({ ...initialContent, description });
    await page.reload();
    await expect(field).toHaveValue(description);
    await expect(page.getByLabel("Social sharing image URL")).toHaveValue("");
});
