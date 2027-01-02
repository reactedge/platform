import { execFileSync } from "node:child_process";
import { expect, type Page } from "@playwright/test";

// Run React SSR in Node to avoid Playwright's component-test JSX transform.
export async function readJsonLd(page: Page, fixture: string) {
    const html = execFileSync(process.execPath, ["--import", "tsx", "render.ts", fixture], {
        cwd: import.meta.dirname, encoding: "utf8", env: { ...process.env, TSX_TSCONFIG_PATH: "../tsconfig.app.json" },
    });
    await page.setContent(html);
    const script = page.locator('script[type="application/ld+json"]');
    await expect(script).toHaveCount(1);
    return JSON.parse(await script.innerText());
}

export async function openEditor(page: Page, blockId: string) {
    await page.route("**/reactedge-runtime.json", route => {
        const api = new URL(route.request().url()).origin;
        return route.fulfill({ json: { integrations: { cmsblockApi: { api } } } });
    });
    let saved: { source: { content: string } } | undefined;
    await page.route(`**/cmsblock/blocks/${blockId}`, route => {
        if (route.request().method() === "PUT") saved = route.request().postDataJSON();
        return saved ? route.fulfill({ json: { ...saved, id: blockId } }) : route.fulfill({ status: 404 });
    });
    await page.goto(`/?contract=${blockId}`);
    return () => {
        if (!saved) throw new Error("No source was saved.");
        return JSON.parse(saved.source.content);
    };
}
