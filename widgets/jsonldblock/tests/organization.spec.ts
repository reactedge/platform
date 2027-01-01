import { execFileSync } from "node:child_process";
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
    const html = execFileSync(process.execPath, ["--import", "tsx", "render.ts", "organization"], {
        cwd: import.meta.dirname, encoding: "utf8", env: { ...process.env, TSX_TSCONFIG_PATH: "../tsconfig.app.json" },
    });
    await page.setContent(html);
    const script = page.locator('script[type="application/ld+json"]');
    await expect(script).toHaveCount(1);
    expect(JSON.parse(await script.innerText())).toEqual(expected);
});

test("Preview and save organisation details with or without a logo.", async ({ page }) => {
    await page.route("**/reactedge-runtime.json", route => {
        const api = new URL(route.request().url()).origin;
        return route.fulfill({ json: { integrations: { cmsblockApi: { api } } } });
    });
    let saved: { source: { content: string } } | undefined;
    await page.route("**/cmsblock/blocks/organization", route => {
        if (route.request().method() === "PUT") saved = route.request().postDataJSON();
        return saved ? route.fulfill({ json: { ...saved, id: "organization" } }) : route.fulfill({ status: 404 });
    });
    await page.goto("/?contract=organization");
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
        expect(JSON.parse(saved!.source.content)).toEqual({ name, url, email, logo: value });
        await page.reload();
        await expect(logo).toHaveValue(value);
    }
});
