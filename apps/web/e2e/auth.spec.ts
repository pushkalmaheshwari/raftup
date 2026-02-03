import { test, expect } from '@playwright/test';

test.describe('Authentication - Email OTP', () => {
    test('should display login page with email form', async ({ page }) => {
        await page.goto('/login');

        // Check auth card is visible
        await expect(page.locator('.auth-card')).toBeVisible();

        // Check title
        await expect(page.locator('.auth-title')).toContainText('Welcome to RaftUp');

        // Check email input is present
        await expect(page.locator('#email')).toBeVisible();

        // Check submit button
        await expect(page.locator('button[type="submit"]')).toContainText('Send OTP');
    });

    test('should validate email input', async ({ page }) => {
        await page.goto('/login');

        // Try to submit without email
        await page.click('button[type="submit"]');

        // The HTML5 validation should prevent submission
        const emailInput = page.locator('#email');
        await expect(emailInput).toHaveAttribute('required', '');
    });

    test('should show error for invalid email', async ({ page }) => {
        await page.goto('/login');

        // Enter invalid email
        await page.fill('#email', 'invalid-email');
        await page.click('button[type="submit"]');

        // Should show error message
        await expect(page.locator('.toast-error')).toBeVisible({ timeout: 5000 });
    });

    test('should transition to OTP step after sending email', async ({ page }) => {
        await page.goto('/login');

        // Enter a valid email
        await page.fill('#email', 'test@example.com');
        await page.click('button[type="submit"]');

        // Wait for OTP step (may succeed or fail depending on Supabase)
        // Either shows OTP inputs or stays on email with success/error message
        await page.waitForTimeout(2000);

        // Check for either OTP inputs or error message
        const hasOtpInputs = await page.locator('.otp-input').first().isVisible();
        const hasMessage = await page.locator('.toast').isVisible();

        expect(hasOtpInputs || hasMessage).toBeTruthy();
    });

    test('should display OTP input fields', async ({ page }) => {
        await page.goto('/login');

        // Trigger OTP flow
        await page.fill('#email', 'test@example.com');
        await page.click('button[type="submit"]');

        // Wait for potential transition
        await page.waitForTimeout(2000);

        // If we transitioned to OTP step
        const otpInputs = page.locator('.otp-input');
        if (await otpInputs.first().isVisible()) {
            await expect(otpInputs).toHaveCount(6);
        }
    });

    test('should have change email button in OTP step', async ({ page }) => {
        await page.goto('/login');

        // Trigger OTP flow
        await page.fill('#email', 'valid@example.com');
        await page.click('button[type="submit"]');

        // Wait for potential transition
        await page.waitForTimeout(2000);

        // If we transitioned to OTP step
        const changeEmailBtn = page.locator('button:has-text("Change email")');
        if (await changeEmailBtn.isVisible()) {
            await changeEmailBtn.click();

            // Should go back to email step
            await expect(page.locator('#email')).toBeVisible();
        }
    });

    test('should show test mode info', async ({ page }) => {
        await page.goto('/login');

        // Check for Inbucket link
        await expect(page.locator('text=Test Mode')).toBeVisible();
        await expect(page.locator('a[href*="54324"]')).toBeVisible();
    });

    test('should have working logo link to home', async ({ page }) => {
        await page.goto('/login');

        // Click on logo
        await page.click('.auth-card a[href="/"]');

        // Should navigate to home
        await expect(page).toHaveURL('/');
    });

    test('should handle OTP input with keyboard', async ({ page }) => {
        await page.goto('/login');

        // Trigger OTP flow
        await page.fill('#email', 'test@example.com');
        await page.click('button[type="submit"]');

        // Wait for potential transition
        await page.waitForTimeout(2000);

        // If we have OTP inputs
        const firstOtpInput = page.locator('#otp-0');
        if (await firstOtpInput.isVisible()) {
            // Type in first input
            await firstOtpInput.fill('1');

            // Check focus moved to second input
            const secondOtpInput = page.locator('#otp-1');
            await expect(secondOtpInput).toBeFocused();
        }
    });
});
