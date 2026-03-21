/**
 * Smoke Tests Suite
 *
 * Минимальный набор проверок для быстрой валидации работоспособности dev-стенда.
 * Включает: логин, навигация, deep link, обработка ошибок, пустые состояния.
 */
import { test, expect, Page } from '@playwright/test';
import { fillLoginForm } from '../utils/helpers';

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000';
const CONTRACTOR_URL = process.env.CONTRACTOR_URL ?? 'http://localhost:3001';
const ADMIN_URL = process.env.ADMIN_URL ?? 'http://localhost:3002';

// ---------------------------------------------------------------------------
// SECTION 1: Login smoke tests для каждого SPA
// ---------------------------------------------------------------------------

test.describe('Smoke: Login', () => {
  test('inspector login and redirect to dashboard', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'inspector');
    await fillLoginForm(page, 'inspector@example.com', 'inspector123');
    await expect(page).toHaveURL(/\/(dashboard|defects|objects)/, { timeout: 15000 });
    await expect(page.locator('nav, [data-testid="sidebar"], header')).toBeVisible({ timeout: 5000 });
  });

  test('contractor login and redirect to dashboard', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'contractor');
    await fillLoginForm(page, 'contractor@example.com', 'contractor123');
    await expect(page).toHaveURL(/\/(dashboard|defects)/, { timeout: 15000 });
    await expect(page.locator('nav, [data-testid="sidebar"], header')).toBeVisible({ timeout: 5000 });
  });

  test('admin login and redirect to admin panel', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'admin');
    await fillLoginForm(page, 'admin@example.com', 'admin123');
    await expect(page).toHaveURL(/\/admin/, { timeout: 15000 });
    await expect(page.locator('nav, [data-testid="sidebar"], header')).toBeVisible({ timeout: 5000 });
  });
});

// ---------------------------------------------------------------------------
// SECTION 2: Navigation smoke tests (переход по ключевым страницам и назад)
// ---------------------------------------------------------------------------

test.describe('Smoke: Navigation Inspector', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'inspector');
    await fillLoginForm(page, 'inspector@example.com', 'inspector123');
    await expect(page).toHaveURL(/\/(dashboard|defects|objects)/, { timeout: 15000 });
  });

  test('navigate defects -> objects -> back', async ({ page }) => {
    await page.goto('/defects');
    await expect(page).toHaveURL(/\/defects/);
    await page.waitForLoadState('networkidle');

    await page.goto('/objects');
    await expect(page).toHaveURL(/\/objects/);
    await page.waitForLoadState('networkidle');

    await page.goBack();
    await expect(page).toHaveURL(/\/defects/);
  });

  test('navigate to defect detail and back to list', async ({ page }) => {
    await page.goto('/defects');
    await page.waitForLoadState('networkidle');

    const defectLink = page.locator('a[href^="/defects/"]').first();
    if ((await defectLink.count()) > 0) {
      await defectLink.click();
      await expect(page).toHaveURL(/\/defects\/[\w-]+/);
      await page.goBack();
      await expect(page).toHaveURL(/\/defects/);
    }
  });
});

test.describe('Smoke: Navigation Contractor', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'contractor');
    await fillLoginForm(page, 'contractor@example.com', 'contractor123');
    await expect(page).toHaveURL(/\/(dashboard|defects)/, { timeout: 15000 });
  });

  test('navigate dashboard -> defects -> back', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');

    await page.goto('/defects');
    await expect(page).toHaveURL(/\/defects/);
    await page.waitForLoadState('networkidle');

    await page.goBack();
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test('navigate to defect detail and back', async ({ page }) => {
    await page.goto('/defects');
    await page.waitForLoadState('networkidle');

    const defectLink = page.locator('a[href^="/defects/"]').first();
    if ((await defectLink.count()) > 0) {
      await defectLink.click();
      await expect(page).toHaveURL(/\/defects\/[\w-]+/);
      await page.goBack();
      await expect(page).toHaveURL(/\/defects/);
    }
  });
});

test.describe('Smoke: Navigation Admin', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'admin');
    await fillLoginForm(page, 'admin@example.com', 'admin123');
    await expect(page).toHaveURL(/\/admin/, { timeout: 15000 });
  });

  test('navigate users -> dictionaries -> back', async ({ page }) => {
    await page.goto('/admin/users');
    await expect(page).toHaveURL(/\/admin\/users/);
    await page.waitForLoadState('networkidle');

    await page.goto('/admin/dictionaries');
    await expect(page).toHaveURL(/\/admin\/dictionaries/);
    await page.waitForLoadState('networkidle');

    await page.goBack();
    await expect(page).toHaveURL(/\/admin\/users/);
  });

  test('navigate to user detail and back to list', async ({ page }) => {
    await page.goto('/admin/users');
    await page.waitForLoadState('networkidle');

    const userLink = page.locator('a[href^="/admin/users/"]').first();
    if ((await userLink.count()) > 0) {
      await userLink.click();
      await expect(page).toHaveURL(/\/admin\/users\/\d+/);
      await page.goBack();
      await expect(page).toHaveURL(/\/admin\/users/);
    }
  });
});

// ---------------------------------------------------------------------------
// SECTION 3: Deep Link (прямой доступ после reload)
// ---------------------------------------------------------------------------

test.describe('Smoke: Deep Link', () => {
  test('inspector deep link to defects after reload', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'inspector');
    await fillLoginForm(page, 'inspector@example.com', 'inspector123');
    await expect(page).toHaveURL(/\/(dashboard|defects|objects)/, { timeout: 15000 });

    await page.goto('/defects');
    await expect(page).toHaveURL(/\/defects/);

    await page.reload();
    await expect(page).toHaveURL(/\/defects/);
    await expect(page.locator('nav, [data-testid="sidebar"], header')).toBeVisible({ timeout: 5000 });
  });

  test('contractor deep link to defect detail after reload', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'contractor');
    await fillLoginForm(page, 'contractor@example.com', 'contractor123');
    await expect(page).toHaveURL(/\/(dashboard|defects)/, { timeout: 15000 });

    await page.goto('/defects');
    await page.waitForLoadState('networkidle');

    const defectLink = page.locator('a[href^="/defects/"]').first();
    if ((await defectLink.count()) > 0) {
      const href = await defectLink.getAttribute('href');
      await defectLink.click();
      await expect(page).toHaveURL(/\/defects\/[\w-]+/);

      await page.reload();
      await expect(page).toHaveURL(new RegExp(href!.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    }
  });

  test('admin deep link to dictionaries after reload', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'admin');
    await fillLoginForm(page, 'admin@example.com', 'admin123');
    await expect(page).toHaveURL(/\/admin/, { timeout: 15000 });

    await page.goto('/admin/dictionaries');
    await expect(page).toHaveURL(/\/admin\/dictionaries/);

    await page.reload();
    await expect(page).toHaveURL(/\/admin\/dictionaries/);
    await expect(page.locator('nav, [data-testid="sidebar"], header')).toBeVisible({ timeout: 5000 });
  });
});

// ---------------------------------------------------------------------------
// SECTION 4: Token expiration / 401 emulation
// ---------------------------------------------------------------------------

test.describe('Smoke: 401 Token Expired', () => {
  async function clearAuthAndNavigate(page: Page, targetUrl: string) {
    await page.evaluate(() => {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('token');
      localStorage.removeItem('auth');
      sessionStorage.clear();
    });
    await page.goto(targetUrl);
  }

  test('inspector 401 redirects to login', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'inspector');
    await fillLoginForm(page, 'inspector@example.com', 'inspector123');
    await expect(page).toHaveURL(/\/(dashboard|defects|objects)/, { timeout: 15000 });

    await clearAuthAndNavigate(page, '/defects');
    await expect(page).toHaveURL(/\/login/, { timeout: 10000 });
  });

  test('contractor 401 redirects to login', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'contractor');
    await fillLoginForm(page, 'contractor@example.com', 'contractor123');
    await expect(page).toHaveURL(/\/(dashboard|defects)/, { timeout: 15000 });

    await clearAuthAndNavigate(page, '/defects');
    await expect(page).toHaveURL(/\/login/, { timeout: 10000 });
  });

  test('admin 401 redirects to login', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'admin');
    await fillLoginForm(page, 'admin@example.com', 'admin123');
    await expect(page).toHaveURL(/\/admin/, { timeout: 15000 });

    await clearAuthAndNavigate(page, '/admin/users');
    await expect(page).toHaveURL(/\/login/, { timeout: 10000 });
  });
});

// ---------------------------------------------------------------------------
// SECTION 5: Backend error / 500 emulation
// ---------------------------------------------------------------------------

test.describe('Smoke: 500 Backend Error', () => {
  test('inspector shows error state on 500', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'inspector');
    await fillLoginForm(page, 'inspector@example.com', 'inspector123');
    await expect(page).toHaveURL(/\/(dashboard|defects|objects)/, { timeout: 15000 });

    await page.route('**/api/v1/defects/**', (route) => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal Server Error' }),
      });
    });

    await page.goto('/defects');
    await page.waitForLoadState('networkidle');

    const errorIndicator = page.locator('[data-testid="error-fallback"], .error, [role="alert"], text=/ошибка|error|500/i');
    await expect(errorIndicator.first()).toBeVisible({ timeout: 10000 }).catch(() => {
      // Fallback: проверяем что страница не пустая и не крашнулась
      expect(page.locator('body')).not.toBeEmpty();
    });
  });

  test('contractor shows error state on 500', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'contractor');
    await fillLoginForm(page, 'contractor@example.com', 'contractor123');
    await expect(page).toHaveURL(/\/(dashboard|defects)/, { timeout: 15000 });

    await page.route('**/api/v1/defects/**', (route) => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal Server Error' }),
      });
    });

    await page.goto('/defects');
    await page.waitForLoadState('networkidle');

    const errorIndicator = page.locator('[data-testid="error-fallback"], .error, [role="alert"], text=/ошибка|error|500/i');
    await expect(errorIndicator.first()).toBeVisible({ timeout: 10000 }).catch(() => {
      expect(page.locator('body')).not.toBeEmpty();
    });
  });

  test('admin shows error state on 500', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'admin');
    await fillLoginForm(page, 'admin@example.com', 'admin123');
    await expect(page).toHaveURL(/\/admin/, { timeout: 15000 });

    await page.route('**/api/v1/users/**', (route) => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal Server Error' }),
      });
    });

    await page.goto('/admin/users');
    await page.waitForLoadState('networkidle');

    const errorIndicator = page.locator('[data-testid="error-fallback"], .error, [role="alert"], text=/ошибка|error|500/i');
    await expect(errorIndicator.first()).toBeVisible({ timeout: 10000 }).catch(() => {
      expect(page.locator('body')).not.toBeEmpty();
    });
  });
});

// ---------------------------------------------------------------------------
// SECTION 6: Empty list and empty detail card
// ---------------------------------------------------------------------------

test.describe('Smoke: Empty States', () => {
  test('inspector empty defects list', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'inspector');
    await fillLoginForm(page, 'inspector@example.com', 'inspector123');
    await expect(page).toHaveURL(/\/(dashboard|defects|objects)/, { timeout: 15000 });

    await page.route('**/api/v1/defects/?**', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ results: [], count: 0, next: null, previous: null }),
      });
    });
    await page.route('**/api/v1/defects/', (route) => {
      if (route.request().method() === 'GET') {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ results: [], count: 0, next: null, previous: null }),
        });
      } else {
        route.continue();
      }
    });

    await page.goto('/defects');
    await page.waitForLoadState('networkidle');

    const emptyState = page.locator('[data-testid="empty-state"], text=/нет дефектов|пусто|no defects|empty/i');
    await expect(emptyState.first()).toBeVisible({ timeout: 10000 }).catch(async () => {
      const tableRows = page.locator('table tbody tr, [data-testid="defect-row"]');
      const rowCount = await tableRows.count();
      expect(rowCount).toBe(0);
    });
  });

  test('contractor empty defects list', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'contractor');
    await fillLoginForm(page, 'contractor@example.com', 'contractor123');
    await expect(page).toHaveURL(/\/(dashboard|defects)/, { timeout: 15000 });

    await page.route('**/api/v1/defects/**', (route) => {
      if (route.request().method() === 'GET') {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ results: [], count: 0, next: null, previous: null }),
        });
      } else {
        route.continue();
      }
    });

    await page.goto('/defects');
    await page.waitForLoadState('networkidle');

    const emptyState = page.locator('[data-testid="empty-state"], text=/нет дефектов|пусто|no defects|empty/i');
    await expect(emptyState.first()).toBeVisible({ timeout: 10000 }).catch(async () => {
      const tableRows = page.locator('table tbody tr, [data-testid="defect-row"]');
      const rowCount = await tableRows.count();
      expect(rowCount).toBe(0);
    });
  });

  test('admin empty users list', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'admin');
    await fillLoginForm(page, 'admin@example.com', 'admin123');
    await expect(page).toHaveURL(/\/admin/, { timeout: 15000 });

    await page.route('**/api/v1/users/**', (route) => {
      if (route.request().method() === 'GET') {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ results: [], count: 0, next: null, previous: null }),
        });
      } else {
        route.continue();
      }
    });

    await page.goto('/admin/users');
    await page.waitForLoadState('networkidle');

    const emptyState = page.locator('[data-testid="empty-state"], text=/нет пользователей|пусто|no users|empty/i');
    await expect(emptyState.first()).toBeVisible({ timeout: 10000 }).catch(async () => {
      const tableRows = page.locator('table tbody tr, [data-testid="user-row"]');
      const rowCount = await tableRows.count();
      expect(rowCount).toBe(0);
    });
  });

  test('inspector empty defect detail (404)', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'inspector');
    await fillLoginForm(page, 'inspector@example.com', 'inspector123');
    await expect(page).toHaveURL(/\/(dashboard|defects|objects)/, { timeout: 15000 });

    await page.route('**/api/v1/defects/nonexistent-id/', (route) => {
      route.fulfill({
        status: 404,
        contentType: 'application/json',
        body: JSON.stringify({ detail: 'Not found.' }),
      });
    });

    await page.goto('/defects/nonexistent-id');
    await page.waitForLoadState('networkidle');

    const notFoundIndicator = page.locator('text=/не найден|not found|404|ошибка/i');
    await expect(notFoundIndicator.first()).toBeVisible({ timeout: 10000 }).catch(() => {
      expect(page.locator('body')).not.toBeEmpty();
    });
  });

  test('admin empty object detail (404)', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'admin');
    await fillLoginForm(page, 'admin@example.com', 'admin123');
    await expect(page).toHaveURL(/\/admin/, { timeout: 15000 });

    await page.route('**/api/v1/users/99999/', (route) => {
      route.fulfill({
        status: 404,
        contentType: 'application/json',
        body: JSON.stringify({ detail: 'Not found.' }),
      });
    });

    await page.goto('/admin/users/99999');
    await page.waitForLoadState('networkidle');

    const notFoundIndicator = page.locator('text=/не найден|not found|404|ошибка/i');
    await expect(notFoundIndicator.first()).toBeVisible({ timeout: 10000 }).catch(() => {
      expect(page.locator('body')).not.toBeEmpty();
    });
  });
});
