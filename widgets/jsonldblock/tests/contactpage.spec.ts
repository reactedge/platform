import { expect, test } from "@playwright/test";
import { openEditor, readJsonLd } from "./contractFixtures.ts";
import contract from "../public/page-contact.json" with { type: "json" };

const { blockId, initialContent } = contract.data.structured;

test("Render contact page metadata with a root-relative sharing image in WebPage JSON-LD.", async ({ page }) => {
    expect(await readJsonLd(page, blockId)).toEqual({
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: initialContent.title,
        description: initialContent.description,
        image: "/5409710.webp",
    });
});

test("Preserve the contact page sharing image when editing and reloading the saved metadata.", async ({ page }) => {
    const savedContent = await openEditor(page, blockId);
    await expect(page.getByRole("heading", { name: contract.data.title })).toBeVisible();
    const image = page.getByLabel("Social sharing image URL");
    await expect(image).toHaveValue(initialContent.image);
    await expect(page.locator("pre")).toContainText(initialContent.image);
    const title = "Contact our team";
    await page.getByLabel("Page title").fill(title);
    await page.getByRole("button", { name: "Save source" }).click();
    await expect(page.getByRole("status")).toContainText("Source saved");
    expect(savedContent()).toEqual({ ...initialContent, title });
    await page.reload();
    await expect(page.getByLabel("Page title")).toHaveValue(title);
    await expect(image).toHaveValue(initialContent.image);
});
