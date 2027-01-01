import { expect, test, type Page } from "@playwright/test";
import contract from "../public/default.json" with { type: "json" };
import { readJsonLd } from "./contractFixtures.ts";

const endpoint = "**/service/cmsblock/blocks/website";

async function configureEditor(page: Page) {
    await page.route("**/reactedge-runtime.json", route => {
        const api = new URL("/service", route.request().url()).href;
        return route.fulfill({ json: { integrations: { cmsblockApi: { api } } } });
    });
}

test("Render a single WebSite JSON-LD script from the local contract without contacting the CMS.", async ({ page }) => {
    expect(await readJsonLd(page, "default")).toEqual({
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": "https://example.com/#website",
        url: "https://example.com/",
        ...contract.data.structured.initialContent,
    });
});

test("Preview changes to the website identity when no saved source exists.", async ({ page }) => {
    await configureEditor(page);
    await page.route(endpoint, route => route.fulfill({ status: 404 }));
    await page.goto("/?contract=default");
    const name = page.getByLabel("Website name");
    await expect(name).toHaveValue(contract.data.structured.initialContent.name);
    await name.fill("</script><b>New name</b>");
    const preview = page.locator("pre");
    await expect(preview).toContainText("New name");
    expect(JSON.parse(await preview.innerText()).name).toBe("</script><b>New name</b>");
    await expect(preview.locator("b")).toHaveCount(0);
});

test("Save website fields to the configured CMS block and restore them on reload.", async ({ page }) => {
    await configureEditor(page);
    let record: { id: string; source: { content: string; format: string } } | undefined;
    await page.route(endpoint, route => {
        if (route.request().method() === "PUT") record = { id: "website", ...route.request().postDataJSON() };
        return record ? route.fulfill({ json: record }) : route.fulfill({ status: 404 });
    });
    await page.goto("/?contract=default");
    await page.getByLabel("Website name").fill("Updated name");
    await page.getByRole("button", { name: "Save source" }).click();
    await expect(page.getByRole("status")).toContainText("Source saved");
    expect(record?.source.format).toBe("text");
    expect(JSON.parse(record!.source.content)).toEqual({ ...contract.data.structured.initialContent, name: "Updated name" });
    await page.reload();
    await expect(page.getByLabel("Website name")).toHaveValue("Updated name");
});

test("Report invalid saved content without treating it as website markup.", async ({ page }) => {
    await configureEditor(page);
    await page.route(endpoint, route => route.fulfill({ json: {
        id: "website", source: { format: "html", content: "<b>Untrusted</b>" },
    } }));
    await page.goto("/?contract=default");
    await expect(page.getByRole("alert")).toBeVisible();
    await expect(page.locator("b")).toHaveCount(0);
});
