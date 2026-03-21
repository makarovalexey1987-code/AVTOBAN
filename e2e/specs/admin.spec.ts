import { test, expect } from '@playwright/test';
import { fillLoginForm } from '../utils/helpers';

test.describe('Admin', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'admin');
    await fillLoginForm(page, 'admin@example.com', 'admin123');
    await expect(page).toHaveURL(/\/admin/, { timeout: 10000 });
  });

  test('create user', async ({ page }) => {
    await page.goto('/admin/users/new');

    await expect(page.getByTestId('user-form')).toBeVisible();

    await page.getByTestId('user-form').locator('input[name="email"]').fill('e2e-test-user@example.com');
    await page.getByTestId('user-form').locator('input[name="last_name"]').fill('Тестов');
    await page.getByTestId('user-form').locator('input[name="first_name"]').fill('Пользователь');
    await page.getByTestId('user-form').locator('input[name="password"]').fill('password123');
    await page.getByTestId('user-form').locator('input[name="password_confirm"]').fill('password123');

    const roleSelect = page.getByTestId('user-role');
    await expect(roleSelect).toBeVisible();
    await roleSelect.selectOption({ index: 1 });

    await page.getByTestId('user-save').click();

    await expect(page).toHaveURL(/\/admin\/users\/\d+/);
  });
});
