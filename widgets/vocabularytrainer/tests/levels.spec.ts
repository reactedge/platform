import { expect, test } from '@playwright/test';

test('keeps difficulty through retry and completion, then offers a new level', async ({ page }) => {
    const levelsRequested: (string | null)[] = [];
    await page.route('**/v2/words/random?level=*', async (route) => {
        levelsRequested.push(new URL(route.request().url()).searchParams.get('level'));
        if (levelsRequested.length === 1) {
            await route.fulfill({ status: 503 });
            return;
        }
        await route.fulfill({ json: { english: 'hello', french: 'bonjour' } });
    });

    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Choose your level' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Beginner' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Advanced' })).toBeVisible();
    expect(levelsRequested).toEqual([]);
    await page.getByRole('button', { name: 'Intermediate' }).click();
    await page.getByRole('button', { name: 'Try again' }).click();

    for (let index = 0; index < 10; index += 1) {
        await page.getByRole('button', { name: 'Reveal translation' }).click();
        await page.getByRole('button', { name: 'I knew it' }).click();
    }
    await expect(page.getByRole('heading', { name: 'Intermediate achievement' })).toBeVisible();
    await expect(page.getByText('10 / 10')).toBeVisible();
    expect(levelsRequested).toEqual(Array(11).fill('intermediate'));

    await page.getByRole('button', { name: 'Play again' }).click();
    await page.getByRole('button', { name: 'Advanced' }).click();
    await expect(page.getByRole('region', { name: 'Game progress' })).toContainText('Advanced');
    expect(levelsRequested.at(-1)).toBe('advanced');
});
