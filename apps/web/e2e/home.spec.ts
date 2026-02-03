import { test, expect } from '@playwright/test';

test.describe('Home Page', () => {
    test('should load the home page with hero section', async ({ page }) => {
        await page.goto('/');

        // Check page title
        await expect(page).toHaveTitle(/RaftUp/);

        // Check hero section is visible
        await expect(page.locator('.hero')).toBeVisible();

        // Check hero title
        await expect(page.locator('.hero-title')).toContainText('Adventure Awaits');

        // Check navigation is present
        await expect(page.locator('.navbar-logo')).toBeVisible();
    });

    test('should display navigation links', async ({ page }) => {
        await page.goto('/');

        // Check nav links
        await expect(page.locator('nav a[href="/"]')).toBeVisible();
        await expect(page.locator('nav a[href="/events"]')).toBeVisible();
        await expect(page.locator('nav a[href="/login"]')).toBeVisible();
    });

    test('should display hero stats', async ({ page }) => {
        await page.goto('/');

        // Check stats section
        await expect(page.locator('.hero-stats')).toBeVisible();
        await expect(page.locator('.stat-item')).toHaveCount(3);
    });

    test('should navigate to events page', async ({ page }) => {
        await page.goto('/');

        // Click on "Explore Events" button
        await page.click('a[href="/events"]');

        // Check we're on events page
        await expect(page).toHaveURL('/events');
        await expect(page.locator('.section-title')).toContainText('Rafting Events');
    });

    test('should navigate to login page', async ({ page }) => {
        await page.goto('/');

        // Click on "Sign In" button
        await page.click('a[href="/login"]');

        // Check we're on login page
        await expect(page).toHaveURL('/login');
        await expect(page.locator('.auth-title')).toContainText('Welcome to RaftUp');
    });

    test('should display featured events section', async ({ page }) => {
        await page.goto('/');

        // Check featured section exists
        await expect(page.locator('.section-header')).toBeVisible();
        await expect(page.locator('text=Featured Adventures')).toBeVisible();
    });

    test('should display features section', async ({ page }) => {
        await page.goto('/');

        // Check features section
        await expect(page.locator('text=Why Choose RaftUp?')).toBeVisible();
    });

    test('should display footer', async ({ page }) => {
        await page.goto('/');

        // Check footer is present
        await expect(page.locator('.footer')).toBeVisible();
        await expect(page.locator('.footer-logo')).toContainText('RaftUp');
    });
});
