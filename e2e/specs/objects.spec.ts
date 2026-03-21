import { test, expect } from '@playwright/test';
import { fillLoginForm } from '../utils/helpers';

test.describe('Objects', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'inspector');
    await fillLoginForm(page, 'inspector@example.com', 'inspector123');
    await expect(page).toHaveURL(/\/(dashboard|defects|objects)/, { timeout: 10000 });
  });

  test('create object', async ({ page }) => {
    const baseUrl = process.env.BASE_URL ?? 'http://localhost:3000';
    const uniqueCode = `E2E-OBJ-${Date.now()}`;

    const typesRes = await page.request.get(`${baseUrl}/api/v1/objects/types/`);
    const types = await typesRes.json();
    const objectTypeId = Array.isArray(types) ? types[0]?.id : types?.results?.[0]?.id;
    if (!objectTypeId) throw new Error('No object types found');

    const createRes = await page.request.post(`${baseUrl}/api/v1/objects/`, {
      data: {
        name: 'E2E объект',
        code: uniqueCode,
        object_type_id: objectTypeId,
        address: 'ул. Тестовая, 1',
      },
      headers: { 'Content-Type': 'application/json' },
    });
    expect(createRes.ok()).toBeTruthy();
    const created = await createRes.json();
    const objectId = created?.id ?? created?.data?.id;
    if (!objectId) throw new Error(`Object create response missing id: ${JSON.stringify(created)}`);

    await page.goto(`/objects/${objectId}`);
    await expect(page).toHaveURL(new RegExp(`/objects/${objectId}`));
    await expect(page.getByText('E2E объект')).toBeVisible();
  });

  test('view object list', async ({ page }) => {
    await page.goto('/objects');

    await expect(page.getByTestId('object-create-btn')).toBeVisible();
  });

  test('edit object', async ({ page }) => {
    await page.goto('/objects');
    await page.waitForLoadState('networkidle');

    const firstObjectLink = page.locator('a[href^="/objects/"]').filter({ hasNot: page.getByText('Создать объект') }).first();
    const linkCount = await firstObjectLink.count();
    if (linkCount === 0) {
      test.skip(true, 'No objects to edit');
    }

    await firstObjectLink.click();
    await expect(page).toHaveURL(/\/objects\/\d+/);

    await page.getByTestId('object-edit-btn').click();
    await expect(page).toHaveURL(/\/objects\/\d+\/edit/);

    const nameInput = page.getByPlaceholder(/Введите название объекта/);
    await nameInput.clear();
    await nameInput.fill('Обновленный E2E объект');
    await page.getByTestId('object-save').click();

    await expect(page).toHaveURL(/\/objects\/\d+/);
    await expect(page.getByText('Обновленный E2E объект')).toBeVisible();
  });

  test('object in defect form', async ({ page }) => {
    await page.goto('/defects/new');

    const draftModal = page.getByRole('dialog').filter({ hasText: 'Восстановление черновика' });
    if (await draftModal.isVisible()) {
      await page.getByRole('button', { name: 'Начать заново' }).click();
    }

    const objectButtons = page.getByTestId('defect-form').locator('div.max-h-64 button');
    await objectButtons.first().waitFor({ state: 'visible', timeout: 15000 });
    const objectCount = await objectButtons.count();
    if (objectCount > 0) {
      await objectButtons.first().click();
      await expect(page.getByRole('heading', { name: 'Выберите объект' })).toBeVisible();
    }
  });
});
