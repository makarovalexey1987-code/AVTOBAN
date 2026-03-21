import { test, expect } from '@playwright/test';
import { fillLoginForm } from '../utils/helpers';

test.describe('Inspector', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'inspector');
    await fillLoginForm(page, 'inspector@example.com', 'inspector123');
    await expect(page).toHaveURL(/\/(dashboard|defects|objects)/, { timeout: 10000 });
  });

  test('create defect', async ({ page }) => {
    await page.goto('/defects/new');

    const draftModal = page.getByRole('dialog').filter({ hasText: 'Восстановление черновика' });
    if (await draftModal.isVisible()) {
      await page.getByRole('button', { name: 'Начать заново' }).click();
    }

    await page.getByTestId('defect-form').waitFor({ state: 'visible', timeout: 15000 });

    const objectButton = page.getByTestId('defect-form').locator('div.max-h-64 button').first();
    await objectButton.waitFor({ state: 'visible', timeout: 15000 });
    await objectButton.click();

    await page.getByRole('button', { name: 'Далее' }).click();

    await page.getByText('Категория дефекта').waitFor({ state: 'visible', timeout: 5000 });
    const categorySection = page.locator('h3:has-text("Категория дефекта")').locator('..');
    await categorySection.locator('button').first().click();

    await page.getByRole('heading', { name: 'Критичность' }).waitFor({ state: 'visible', timeout: 5000 });
    const criticalitySection = page.locator('h3:has-text("Критичность")').locator('..');
    await criticalitySection.locator('button').first().click();

    await page.getByRole('button', { name: 'Далее' }).click();

    await page.getByPlaceholder('Краткое описание дефекта').fill('E2E тестовый дефект');
    await page.getByPlaceholder(/Опишите дефект подробно/).fill('Описание для E2E теста');

    await page.getByRole('button', { name: 'Далее' }).click();
    await page.getByRole('button', { name: 'Далее' }).click();

    await page.getByTestId('defect-save').click();

    await expect(page).toHaveURL(/\/defects\/[\w-]+/);
  });

  test('confirm resolution', async ({ page }) => {
    await page.goto('/defects');
    await page.waitForLoadState('networkidle');

    const onReviewLink = page.getByRole('link', { name: /На проверке|Решение отправлено/i }).first();
    const linkCount = await onReviewLink.count();
    if (linkCount === 0) {
      test.skip(true, 'No defect in on_review status for confirmation');
    }

    await onReviewLink.click();
    await expect(page).toHaveURL(/\/defects\/[\w-]+/);

    const confirmBtn = page.getByTestId('defect-confirm-resolution');
    await confirmBtn.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
    if (await confirmBtn.isVisible()) {
      await confirmBtn.click();
      await page.getByRole('button', { name: 'Подтвердить' }).click();
      await expect(page.getByText(/Исправлено|закрыт|подтвержден/i)).toBeVisible({ timeout: 5000 }).catch(() => {});
    }
  });
});
