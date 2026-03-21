import { test, expect } from '@playwright/test';
import { fillLoginForm } from '../utils/helpers';

test.describe('Auth', () => {
  test('inspector login', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'inspector');
    let loginResponse: { status: number; body?: string } = { status: 0 };
    page.on('response', async (r) => {
      if (r.url().includes('/auth/login/')) {
        loginResponse = { status: r.status(), body: await r.text().catch(() => '') };
      }
    });
    await fillLoginForm(page, 'inspector@example.com', 'inspector123');

    if (!(await page.url()).match(/\/(dashboard|defects|objects)/)) {
      throw new Error(`Login failed. API response: ${JSON.stringify(loginResponse)}`);
    }
    await expect(page).toHaveURL(/\/(dashboard|defects|objects)/, { timeout: 15000 });
  });

  test('contractor login', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'contractor');
    await fillLoginForm(page, 'contractor@example.com', 'contractor123');

    await expect(page).toHaveURL(/\/(dashboard|defects)/, { timeout: 10000 });
  });

  test('admin login', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'admin');
    await fillLoginForm(page, 'admin@example.com', 'admin123');

    await expect(page).toHaveURL(/\/admin/, { timeout: 10000 });
  });

  test('protected route redirects to login', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'inspector');
    await page.goto('/defects');
    await expect(page).toHaveURL(/\/login/);
  });
});
