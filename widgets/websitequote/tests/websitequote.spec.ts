import {expect, test} from "@playwright/test";
import {readFile} from "node:fs/promises";

for (const width of [375, 1200]) {
    test(`quote, edit and download at ${width}px`, async ({page}) => {
        await page.setViewportSize({width, height: 800});
        await page.goto("http://127.0.0.1:5187/");
        const click = (name: string) => page.getByRole("button", {name}).click();
        await click("Get my website quote");
        const total = page.locator(".total strong");
        await expect(total).toHaveText("£30");
        await click("Continue");
        await page.getByLabel("What is the purpose").fill("Garden design");
        await page.getByLabel("What problem").fill("Show previous projects");
        await click("Continue");
        await page.getByLabel("Other").check();
        await expect(total).toHaveText("£35");
        await page.getByLabel("Paste the palette").fill("#ffffff #222222");
        await click("Continue");
        await page.getByLabel("Region map").check();
        await page.getByLabel("Include hosting").check();
        await page.getByLabel("Access the source").check();
        await expect(total).toHaveText("£96");
        const dialog = page.getByRole("dialog");
        expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
        await click("Review quote");
        await click("Back");
        await page.getByLabel("Region map").uncheck();
        await click("Review quote");
        await page.getByText("Terms and refunds").click();
        await expect(page.getByText(/everything paid except £5/)).toBeVisible();
        const download = page.waitForEvent("download");
        await page.getByText("Download quote").click();
        const text = await readFile(await (await download).path(), "utf8");
        expect(text).toContain("Garden design");
        expect(text).toContain("Remaining: £76");
        await page.keyboard.press("Escape");
        await expect(dialog).toBeHidden();
    });
}
