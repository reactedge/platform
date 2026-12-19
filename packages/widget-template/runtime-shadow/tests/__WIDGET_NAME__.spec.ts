import { expect, test } from "@playwright/test";
import type { Locator } from "@playwright/test";

test.describe('__WIDGET_PASCAL_NAME__ Widget', () => {
    let __WIDGET_NAME__: Locator;

    test.beforeEach(async ({ page }) => {
        await page.goto('/?reactedge_debug=eager');
        __WIDGET_NAME__ = page.locator('__WIDGET_NAME__-widget');
        await expect(__WIDGET_NAME__).toBeVisible();
    });

    test('__WIDGET_PASCAL_NAME__ displays its configured heading', async () => {
        const heading = __WIDGET_NAME__.getByRole('heading');
        await expect(heading).toBeVisible();
        await expect(heading).toHaveText(/\S/);
    });

    test('__WIDGET_PASCAL_NAME__ identifies the product by its name and SKU', async () => {
        const product = __WIDGET_NAME__.locator('[data-__WIDGET_NAME__-product]');
        await expect(product.getByText('SKU', { exact: true })).toBeVisible();
        await expect(product.getByText('Name', { exact: true })).toBeVisible();
        await expect(product.getByRole('definition')).toHaveText([/\S/, /\S/]);
    });
});
