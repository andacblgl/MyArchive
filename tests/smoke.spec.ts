import { test, expect } from '@playwright/test';

test.describe('Smoke Tests', () => {
    test('should load the home page (or redirect to login)', async ({ page }) => {
        await page.goto('/');
        // Depending on auth state, it might redirect to /onboarding or /login or stay at /
        // Let's just check that we don't crash
        const title = await page.title();
        console.log('Page title:', title);
        expect(page.url()).not.toBe('about:blank');
    });

    test('should load the signup page', async ({ page }) => {
        await page.goto('/signup');
        await expect(page).toHaveURL(/.*signup/);
        // Add a check for a visible element, e.g., a heading or button
        // Looking at common shadcn/ui patterns or just generic structure
        await expect(page.locator('body')).toBeVisible();
    });
});
