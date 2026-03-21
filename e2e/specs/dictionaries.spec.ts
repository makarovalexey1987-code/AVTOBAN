import { test, expect } from '@playwright/test';
import { fillLoginForm } from '../utils/helpers';

test.describe('Dictionaries', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    if (testInfo.project.name !== 'admin') return;
    await fillLoginForm(page, 'admin@example.com', 'admin123');
    await expect(page).toHaveURL(/\/admin/, { timeout: 10000 });
  });

  test('add defect category', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'admin');
    await page.goto('/admin/dictionaries');

    await page.getByTestId('dictionary-add').click();

    const newRow = page.locator('table tbody tr').filter({ has: page.locator('input[placeholder="Название"]') });
    await newRow.locator('input[placeholder="Название"]').fill('E2E категория');
    await newRow.locator('input[placeholder="Код"]').fill('E2E-CAT');
    await newRow.locator('input[placeholder="Описание"]').fill('Тестовая категория');
    await newRow.getByTestId('dictionary-save-new').or(newRow.getByRole('button').first()).click();

    await expect(page.getByText('E2E категория')).toBeVisible({ timeout: 5000 });
  });

  test('edit object type', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'admin');
    await page.goto('/admin/dictionaries');
    await page.getByRole('button', { name: 'Типы объектов' }).click();

    const editBtn = page.locator('tr[data-testid^="dictionary-item-"]').first().locator('button').first();
    if (await editBtn.count() > 0) {
      await editBtn.click();
      const nameInput = page.locator('tr[data-testid^="dictionary-item-"]').first().locator('input').first();
      await nameInput.clear();
      await nameInput.fill('Обновленный тип');
      await page.getByTestId('dictionary-save').click();
      await expect(page.getByText('Обновленный тип')).toBeVisible({ timeout: 5000 });
    }
  });

  test('add criticality level', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'admin');
    await page.goto('/admin/dictionaries');
    await page.getByRole('button', { name: 'Уровни критичности' }).click();

    await page.getByTestId('dictionary-add').click();

    const newRow = page.locator('table tbody tr').filter({ has: page.locator('input[placeholder="Название"]') });
    await newRow.locator('input[placeholder="Название"]').fill('E2E критичность');
    await newRow.locator('input[placeholder="Код"]').fill('E2E-CRIT');
    await newRow.getByTestId('dictionary-save-new').or(newRow.getByRole('button').first()).click();

    await expect(page.getByText('E2E критичность')).toBeVisible({ timeout: 5000 });
  });

  test('dictionary visible in defect form', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'inspector');
    await fillLoginForm(page, 'inspector@example.com', 'inspector123');
    await expect(page).toHaveURL(/\/(dashboard|defects|objects)/, { timeout: 10000 });

    await page.goto('/defects/new');
    const draftModal = page.getByRole('dialog').filter({ hasText: 'Восстановление черновика' });
    if (await draftModal.isVisible()) {
      await page.getByRole('button', { name: 'Начать заново' }).click();
    }

    const objectButton = page.getByTestId('defect-form').locator('div.max-h-64 button').first();
    await objectButton.waitFor({ state: 'visible', timeout: 10000 });
    await objectButton.click();
    await page.getByRole('button', { name: 'Далее' }).click();

    await expect(page.getByText('Категория дефекта')).toBeVisible();
    await expect(page.getByText('Критичность')).toBeVisible();
    const categoryButtons = page.locator('h3:has-text("Категория дефекта")').locator('..').locator('button');
    await expect(categoryButtons.first()).toBeVisible({ timeout: 5000 });
  });
});
