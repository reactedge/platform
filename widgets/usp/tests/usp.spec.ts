import { expect, test } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";

// Matches settings.timer in public/default.json.
const TIMER_MS = 5000;

const activeText = async (usp: Locator): Promise<string | null> =>
    usp.locator('[data-usp-active="true"]').first().textContent();

test.describe('USP carousel', () => {
    let usp: Locator;

    test.beforeEach(async ({ page }) => {
        await page.setViewportSize({width: 375, height: 667});
        await page.goto('/?reactedge_debug=eager');
        usp = page.locator('usp-widget');
        await expect(usp).toBeVisible();
    });

    async function checkBothSizes(page: Page, check: () => Promise<void>) {
        await test.step("Mobile", check);
        await test.step("Desktop", async () => {
            await page.setViewportSize({width: 1280, height: 800});
            await page.reload();
            await expect(usp).toBeVisible();
            await check();
        });
    }

    test("The USP carousel has an accessible name", async ({page}) => {
        await checkBothSizes(page, async () => {
            const panel = usp.locator('[data-usp-widget]');

            await expect(panel).toBeVisible();
            await expect(panel).toHaveAttribute(
                'aria-label',
                'Unique selling points'
            );
        });
    });

    test("The USP carousel lists all configured selling points", async ({page}) => {
        await checkBothSizes(page, async () => {
            const list = usp.locator('ul[data-usp-list]');

            await expect(list).toHaveCount(1);
            await expect(usp.locator('[data-usp-slide]')).toHaveCount(3);
            await expect(usp.locator('[data-usp-text]').first()).toHaveText(/\S+/);
        });
    });

    test("The USP carousel displays one selling point at a time", async ({page}) => {
        await checkBothSizes(page, async () => {
            const panel = usp.locator('[data-usp-widget]');
            const slides = usp.locator('[data-usp-slide]');

            await expect(usp.locator('[data-usp-active="true"]')).toHaveCount(1);

            const panelBox = (await panel.boundingBox())!;
            let inside = 0;

            for (let i = 0; i < 3; i++) {
                const box = (await slides.nth(i).boundingBox())!;
                const left = Math.max(box.x, panelBox.x);
                const right = Math.min(box.x + box.width, panelBox.x + panelBox.width);

                if (right - left > box.width / 2) {
                    inside++;
                }
            }

            expect(inside).toBe(1);
        });
    });

    test("The USP carousel advances automatically at the configured interval", async ({page}) => {
        await checkBothSizes(page, async () => {
            await expect(usp.locator('[data-usp-widget]'))
                .toHaveAttribute('data-usp-autoplay', 'on');

            const first = await activeText(usp);

            await expect
                .poll(() => activeText(usp), { timeout: TIMER_MS * 2 })
                .not.toEqual(first);

            await expect(usp.locator('[data-usp-active="true"]')).toHaveCount(1);
        });
    });

    test("The USP carousel offers both previous and next controls", async ({page}) => {
        await checkBothSizes(page, async () => {
            await expect(usp.getByRole('button', {name: 'Previous selling point'})).toBeEnabled();
            await expect(usp.getByRole('button', {name: 'Next selling point'})).toBeEnabled();
        });
    });

    test("Advancing the USP carousel shows the next selling point", async ({page}) => {
        await checkBothSizes(page, async () => {
            const first = await activeText(usp);

            await usp.locator('[data-usp-next]').click();

            expect(await activeText(usp)).not.toEqual(first);
        });
    });

    test("Going back in the USP carousel restores the previous selling point", async ({page}) => {
        await checkBothSizes(page, async () => {
            const first = await activeText(usp);

            await usp.locator('[data-usp-next]').click();
            await usp.locator('[data-usp-prev]').click();

            expect(await activeText(usp)).toEqual(first);
        });
    });

    test("Manual USP navigation stops automatic advancement", async ({page}) => {
        await checkBothSizes(page, async () => {
            await usp.locator('[data-usp-next]').click();

            await expect(usp.locator('[data-usp-widget]'))
                .toHaveAttribute('data-usp-autoplay', 'off');

            const chosen = await activeText(usp);

            await page.waitForTimeout(TIMER_MS * 1.5);

            expect(await activeText(usp)).toEqual(chosen);
        });
    });

    test("Keyboard users can advance the USP carousel", async ({page}) => {
        await checkBothSizes(page, async () => {
            const first = await activeText(usp);

            await usp.locator('[data-usp-next]').focus();
            await page.keyboard.press('ArrowRight');

            expect(await activeText(usp)).not.toEqual(first);
            await expect(usp.locator('[data-usp-widget]'))
                .toHaveAttribute('data-usp-autoplay', 'off');
        });
    });

    test("Automatic USP advancement pauses while the carousel has focus", async ({page}) => {
        await checkBothSizes(page, async () => {
            const panel = usp.locator('[data-usp-widget]');

            await usp.locator('[data-usp-prev]').focus();
            await expect(panel).toHaveAttribute('data-usp-paused', 'true');

            const focused = await activeText(usp);

            // Moving focus between the two arrows keeps the widget paused.
            await page.keyboard.press('Tab');
            await expect(usp.locator('[data-usp-next]')).toBeFocused();
            await expect(panel).toHaveAttribute('data-usp-paused', 'true');

            await page.waitForTimeout(TIMER_MS * 1.5);

            expect(await activeText(usp)).toEqual(focused);
            // Focus alone pauses; it does not stop autoplay for good.
            await expect(panel).toHaveAttribute('data-usp-autoplay', 'on');
        });
    });

    test("Automatic USP advancement resumes when focus leaves the carousel", async ({page}) => {
        await checkBothSizes(page, async () => {
            const panel = usp.locator('[data-usp-widget]');
            const prev = usp.locator('[data-usp-prev]');

            await prev.focus();
            await expect(panel).toHaveAttribute('data-usp-paused', 'true');

            await prev.blur();
            await expect(panel).toHaveAttribute('data-usp-paused', 'false');

            const resumed = await activeText(usp);

            await expect
                .poll(() => activeText(usp), { timeout: TIMER_MS * 2 })
                .not.toEqual(resumed);
        });
    });

    test("Reloading the USP carousel preserves all selling points without duplicates", async ({page}) => {
        await checkBothSizes(page, async () => {
            await expect(usp.locator('[data-usp-slide]')).toHaveCount(3);

            await page.reload();

            await expect(usp.locator('[data-usp-slide]')).toHaveCount(3);
            await expect(usp.locator('[data-usp-active="true"]')).toHaveCount(1);
        });
    });
});

test.describe('USP contracts', () => {
    const mountContract = async (page: Page, id: string, contract: unknown) => {
        await page.evaluate(({ hostId, payload }) => {
            const host = document.createElement('usp-widget');
            host.id = hostId;
            document.body.appendChild(host);
            const api = (window as unknown as Record<string, { mount: (el: HTMLElement, c: unknown) => void }>)
                .ReactEdge_usp;
            api!.mount(host, payload);
        }, { hostId: id, payload: contract });

        const widget = page.locator(`#${id}`);
        await expect(widget.locator('[data-usp-widget]')).toBeVisible();
        return widget;
    };

    test.beforeEach(async ({ page }) => {
        await page.goto('/?reactedge_debug=eager');
        await expect(page.locator('usp-widget').first()).toBeVisible();
    });

    test("The USP carousel uses English labels when translations are absent", async ({ page }) => {
        const usp = page.locator('usp-widget').first();

        await expect(usp.getByRole('region', { name: 'Unique selling points' })).toBeVisible();
        await expect(usp.getByRole('button', { name: 'Previous selling point' })).toBeVisible();
        await expect(usp.getByRole('button', { name: 'Next selling point' })).toBeVisible();
        await expect(usp.getByRole('listitem', { name: '1 of 3' })).toBeAttached();
    });

    test("The USP carousel supports navigation with legacy layout settings", async ({ page }) => {
        const usp = await mountContract(page, 'usp-legacy', {
            data: { slides: [{ text: 'Free delivery' }, { text: 'Easy returns' }] },
            settings: { mode: { desktop: 'static', tablet: 'slider', mobile: 'slider' } },
        });

        await expect(usp.locator('[data-usp-active="true"]')).toContainText('Free delivery');
        await usp.getByRole('button', { name: 'Next selling point' }).click();
        await expect(usp.locator('[data-usp-active="true"]')).toContainText('Easy returns');
    });

    test("The USP carousel uses configured translations for navigation and slide positions", async ({ page }) => {
        const contract = await (await page.request.get('/fr.json')).json();
        const usp = await mountContract(page, 'usp-fr', contract);

        await expect(usp.getByRole('region', { name: 'Nos engagements' })).toBeVisible();
        await expect(usp.getByRole('button', { name: 'Argument précédent' })).toBeVisible();
        await expect(usp.getByRole('button', { name: 'Argument suivant' })).toBeVisible();
        await expect(usp.getByRole('listitem', { name: '1 sur 3' })).toBeAttached();
        await expect(usp.locator('[data-usp-active="true"]')).toContainText('Livraison offerte');

        await usp.getByRole('button', { name: 'Argument suivant' }).click();
        await expect(usp.getByRole('listitem', { name: '2 sur 3' })).toHaveAttribute('data-usp-active', 'true');
    });

    test("Missing USP translations fall back to English", async ({ page }) => {
        const usp = await mountContract(page, 'usp-partial', {
            data: { slides: [{ text: 'Un' }, { text: 'Deux' }] },
            settings: { timer: 60000, theme: 'light' },
            translations: { 'Next selling point': 'Argument suivant' },
        });

        await expect(usp.getByRole('button', { name: 'Argument suivant' })).toBeVisible();
        await expect(usp.getByRole('button', { name: 'Previous selling point' })).toBeVisible();
        await expect(usp.getByRole('listitem', { name: '1 of 2' })).toBeAttached();
    });
});
