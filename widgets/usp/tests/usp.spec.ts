import { expect, test, type Locator, type Page } from "@playwright/test";
import contract from "../public/default.json" with { type: "json" };
import french from "../public/fr.json" with { type: "json" };

const { slides } = contract.data;
const { timer } = contract.settings;

async function expectSellingPoint(widget: Locator, index: number) {
    const active = widget.getByRole("listitem");
    const point = slides[index]!;
    await expect(active).toHaveCount(1);
    await expect(active).toHaveAttribute("data-usp-active", "true");
    await expect(active.getByRole("heading")).toHaveText(point.heading);
    await expect(active.locator("[data-usp-text]")).toHaveText(point.text);
    await expect(active).toBeInViewport({ ratio: 0.9 });
}

async function mountContract(page: Page, id: string, payload: unknown) {
    await page.evaluate(({ id, payload }) => {
        const host = document.createElement("usp-widget");
        host.id = id;
        document.body.appendChild(host);
        const api = (window as unknown as { ReactEdge_usp: { mount(el: HTMLElement, data: unknown): void } }).ReactEdge_usp;
        api.mount(host, payload);
    }, { id, payload });
    const widget = page.locator(`#${id}`);
    await expect(widget.getByRole("region")).toBeVisible();
    return widget;
}

test.describe("USP carousel", () => {
    let usp: Locator;
    let next: Locator;
    let previous: Locator;

    test.beforeEach(async ({ page }) => {
        await page.setViewportSize({ width: 375, height: 667 });
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.clock.install();
        await page.goto("/?reactedge_debug=eager");
        usp = page.locator("usp-widget").first();
        await expect(usp).toBeVisible();
        next = usp.locator("[data-usp-next]");
        previous = usp.locator("[data-usp-prev]");
    });

    async function checkBothSizes(page: Page, check: () => Promise<void>) {
        await test.step("Mobile", check);
        await test.step("Desktop", async () => {
            await page.setViewportSize({ width: 1280, height: 800 });
            await page.reload();
            await expect(usp).toBeVisible();
            await check();
        });
    }

    test("Display the first selling point defined in the contract on initial load.", async ({ page }) => {
        await checkBothSizes(page, async () => {
            await expect(usp.getByRole("list")).toHaveCount(1);
            await expect(usp.locator("[data-usp-slide]")).toHaveCount(slides.length);
            await expectSellingPoint(usp, 0);
            for (let index = 1; index < slides.length; index++) {
                await expect(usp.locator("[data-usp-slide]").nth(index)).not.toBeInViewport({ ratio: 0.5 });
            }
        });
    });

    test("Automatically display successive selling points at the interval defined in the contract.", async ({ page }) => {
        // Freeze time before mounting so elapsed time starts at the configured interval boundary.
        await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now()) + 1000));
        for (const interval of [timer, 2300]) {
            await test.step(`${interval} ms interval`, async () => {
                const widget = await mountContract(page, `timed-${interval}`, {
                    data: contract.data, settings: { ...contract.settings, timer: interval },
                });
                for (const index of slides.keys()) {
                    await page.clock.runFor(interval - 1);
                    await expectSellingPoint(widget, index);
                    await page.clock.runFor(1);
                    await expectSellingPoint(widget, (index + 1) % slides.length);
                }
            });
        }
    });

    test("Allow visitors to navigate to the next selling point.", async ({ page }) => {
        await checkBothSizes(page, async () => {
            for (let step = 1; step <= slides.length; step++) {
                await next.click();
                await expectSellingPoint(usp, step % slides.length);
            }
        });
        const legacy = await mountContract(page, "usp-legacy", {
            data: contract.data,
            settings: { mode: { desktop: "static", tablet: "slider", mobile: "slider" } },
        });
        await legacy.getByRole("button", { name: "Next selling point" }).click();
        await expectSellingPoint(legacy, 1);
    });

    test("Allow visitors to navigate to the previous selling point.", async ({ page }) => {
        await checkBothSizes(page, async () => {
            for (let index = slides.length - 1; index >= 0; index--) {
                await previous.click();
                await expectSellingPoint(usp, index);
            }
        });
    });

    test("Allow visitors to navigate between selling points using the keyboard.", async ({ page }) => {
        await checkBothSizes(page, async () => {
            await next.press("ArrowRight");
            await expectSellingPoint(usp, 1);
            await next.press("ArrowLeft");
            await expectSellingPoint(usp, 0);
            await expect(next).toBeFocused();
        });
    });

    test("Stop automatic rotation when visitors navigate manually.", async ({ page }) => {
        await checkBothSizes(page, async () => {
            await next.click();
            await next.blur();
            await expectSellingPoint(usp, 1);
            await page.clock.runFor(timer * 2);
            await expectSellingPoint(usp, 1);
        });
    });

    test("Pause automatic rotation while the widget has focus and resume when focus leaves, unless manual navigation has been used.", async ({ page }) => {
        await checkBothSizes(page, async () => {
            await previous.focus();
            await page.clock.runFor(timer);
            await expectSellingPoint(usp, 0);
            await page.keyboard.press("Tab");
            await expect(next).toBeFocused();
            await page.clock.runFor(timer);
            await expectSellingPoint(usp, 0);
            await next.blur();
            await page.clock.runFor(timer);
            await expectSellingPoint(usp, 1);
            await next.press("ArrowRight");
            await expectSellingPoint(usp, 2);
            await next.blur();
            await page.clock.runFor(timer);
            await expectSellingPoint(usp, 2);
        });
    });

    test("Display translated interface labels according to the contract.", async ({ page }) => {
        await test.step("English defaults", async () => {
            await expect(usp.getByRole("region", { name: "Unique selling points" })).toBeVisible();
            await expect(previous).toHaveAccessibleName("Previous selling point");
            await expect(next).toHaveAccessibleName("Next selling point");
            await expect(usp.getByRole("listitem")).toHaveAccessibleName(`1 of ${slides.length}`);
        });
        await test.step("Translated labels and positions", async () => {
            const widget = await mountContract(page, "usp-fr", french);
            const labels = french.translations;
            await expect(widget.getByRole("region")).toHaveAccessibleName(labels["Unique selling points"]);
            await expect(widget.locator("[data-usp-prev]")).toHaveAccessibleName(labels["Previous selling point"]);
            await expect(widget.getByRole("listitem")).toHaveAccessibleName("1 sur 3");
            await expect(widget.getByRole("heading")).toHaveText(french.data.slides[0]!.heading);
            await widget.getByRole("button", { name: labels["Next selling point"] }).click();
            await expect(widget.getByRole("listitem")).toHaveAccessibleName("2 sur 3");
        });
        await test.step("Missing labels fall back to English", async () => {
            const widget = await mountContract(page, "usp-partial", {
                ...contract, translations: { "Next selling point": "Argument suivant" },
            });
            await expect(widget.locator("[data-usp-next]")).toHaveAccessibleName("Argument suivant");
            await expect(widget.locator("[data-usp-prev]")).toHaveAccessibleName("Previous selling point");
            await expect(widget.getByRole("listitem")).toHaveAccessibleName(`1 of ${slides.length}`);
        });
    });
});
