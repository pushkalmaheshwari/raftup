import { test, expect } from '@playwright/test';

test.describe('Events Page', () => {
    test('should load the events page', async ({ page }) => {
        await page.goto('/events');

        // Check page header
        await expect(page.locator('.section-title')).toContainText('Rafting Events');
        await expect(page.locator('.section-subtitle')).toBeVisible();
    });

    test('should display filter buttons', async ({ page }) => {
        await page.goto('/events');

        // Check filter buttons exist
        await expect(page.locator('button:has-text("All Events")')).toBeVisible();
        await expect(page.locator('button:has-text("Upcoming")')).toBeVisible();
        await expect(page.locator('button:has-text("Completed")')).toBeVisible();
    });

    test('should filter events by status', async ({ page }) => {
        await page.goto('/events');

        // Click on "All Events" filter
        await page.click('button:has-text("All Events")');

        // Check the button is now primary (active)
        const allEventsBtn = page.locator('button:has-text("All Events")');
        await expect(allEventsBtn).toHaveClass(/btn-primary/);

        // Click on "Upcoming" filter
        await page.click('button:has-text("Upcoming")');

        // Check the button changes
        const upcomingBtn = page.locator('button:has-text("Upcoming")');
        await expect(upcomingBtn).toHaveClass(/btn-primary/);
    });

    test('should display events grid or empty state', async ({ page }) => {
        await page.goto('/events');

        // Wait for loading to complete
        await page.waitForSelector('.grid-3, .loading', { state: 'attached' });

        // Should either show events or empty state
        const hasEvents = await page.locator('.card').count();
        const hasEmptyState = await page.locator('text=No events found').isVisible();

        expect(hasEvents > 0 || hasEmptyState).toBeTruthy();
    });

    test('should display event cards with correct structure', async ({ page }) => {
        await page.goto('/events');

        // Wait for potential loading
        await page.waitForTimeout(1000);

        const cards = page.locator('.card');
        const cardCount = await cards.count();

        if (cardCount > 0) {
            // Check first card has expected structure
            const firstCard = cards.first();
            await expect(firstCard.locator('.card-title')).toBeVisible();
            await expect(firstCard.locator('.card-meta')).toBeVisible();
            await expect(firstCard.locator('.card-footer')).toBeVisible();
        }
    });

    test('should have book now buttons on event cards', async ({ page }) => {
        await page.goto('/events');

        // Wait for potential loading
        await page.waitForTimeout(1000);

        const bookButtons = page.locator('button:has-text("Book Now")');
        const count = await bookButtons.count();

        // If there are events, there should be book buttons
        const cards = page.locator('.card');
        const cardCount = await cards.count();

        if (cardCount > 0) {
            expect(count).toBeGreaterThan(0);
        }
    });
});
