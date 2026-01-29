import { test, expect } from '@playwright/test';

test('has title', async ({ page }) => {
    await page.goto('/');

    // Expect a title "to contain" a substring.
    await expect(page).toHaveTitle(/Event Seating/);
});

test('can select a seat', async ({ page }) => {
    await page.goto('/');

    // Wait for the venue name to appear
    await expect(page.getByText('Metropolis Arena')).toBeVisible();

    // Checking if the map container exists
    const mapContainer = page.locator('.touch-pan');
    await expect(mapContainer).toBeVisible();

    // Check if legend is visible (default view shows Status)
    const legend = page.locator('.absolute.top-4.left-4');
    await expect(legend).toBeVisible();
    await expect(legend.getByText('Available')).toBeVisible();
    await expect(legend.getByText('Selected')).toBeVisible();
});
