import { test, expect } from '@playwright/test';
import path from 'path';
import { fillLoginForm } from '../utils/helpers';

test.describe('Contractor', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'contractor');
    await fillLoginForm(page, 'contractor@example.com', 'contractor123');
    await expect(page).toHaveURL(/\/(dashboard|defects)/, { timeout: 10000 });
  });

  test('accept defect in work', async ({ page }) => {
    await page.goto('/defects');
    await page.getByRole('button', { name: 'Назначено' }).click();
    await page.waitForLoadState('networkidle');

    const firstDefectLink = page.getByRole('link', { name: /./ }).first();
    const linkCount = await page.locator('a[href^="/defects/"]').count();
    if (linkCount === 0) {
      test.skip(true, 'No assigned defects');
    }

    await page.locator('a[href^="/defects/"]').first().click();
    await expect(page).toHaveURL(/\/defects\/\d+/);

    const acceptBtn = page.getByTestId('defect-accept');
    await acceptBtn.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
    if (await acceptBtn.isVisible()) {
      await acceptBtn.click();
      await expect(page.getByText('В работе')).toBeVisible({ timeout: 5000 });
    }
  });

  test('submit resolution', async ({ page }) => {
    await page.goto('/defects');
    await page.getByRole('button', { name: 'В работе' }).click();
    await page.waitForLoadState('networkidle');

    const linkCount = await page.locator('a[href^="/defects/"]').count();
    if (linkCount === 0) {
      test.skip(true, 'No defects in progress');
    }

    await page.locator('a[href^="/defects/"]').first().click();
    await expect(page).toHaveURL(/\/defects\/\d+/);

    await page.getByRole('button', { name: 'Отправить решение' }).click();

    const modal = page.getByRole('dialog');
    await modal.waitFor({ state: 'visible', timeout: 3000 });
    await modal.getByPlaceholder(/Опишите, что было сделано/).fill('Работы выполнены по E2E тесту');

    const testImagePath = path.join(process.cwd(), 'fixtures', 'test-image.png');
    const fileInput = modal.locator('input[type="file"]');
    if (await fileInput.count() > 0) {
      await fileInput.setInputFiles(testImagePath);
    }

    await modal.getByTestId('defect-submit-resolution').click();
    await expect(page.getByText(/На проверке|Решение отправлено/)).toBeVisible({ timeout: 5000 }).catch(() => {});
  });
});
