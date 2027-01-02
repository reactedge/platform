import { openEditor, readJsonLd } from "./contractFixtures.ts";
import { expect, test } from "@playwright/test";
import contract from "../public/organization.json" with { type: "json" };

const { name, url, email } = contract.data.structured.initialContent;
const expected = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": url + "#organization",
    name, url, email,
};

test("Render an Organization JSON-LD script that omits an empty logo.", async ({ page }) => {
    expect(await readJsonLd(page, "organization")).toEqual(expected);
});

test("Preview and save organisation details with or without a logo.", async ({ page }) => {
    const savedContent = await openEditor(page, "organization");
    await expect(page.getByRole("heading", { name: contract.data.title })).toHaveCSS("color", "rgb(31, 41, 55)");
    await expect(page.getByLabel("Organisation name")).toHaveValue(name);
    await expect(page.getByLabel("Website URL")).toHaveValue(url);
    await expect(page.getByLabel("Contact email")).toHaveValue(email);
    const logo = page.getByLabel("Logo URL");
    const save = page.getByRole("button", { name: "Save source" });
    for (const value of ["", "https://reactedge.net/logo.png"]) {
        await logo.fill(value);
        expect(JSON.parse(await page.locator("pre").innerText())).toEqual(value ? { ...expected, logo: value } : expected);
        await save.click();
        await expect(page.getByRole("status")).toContainText("Source saved");
        expect(savedContent()).toEqual({ name, url, email, logo: value });
        await page.reload();
        await expect(logo).toHaveValue(value);
    }
});
