import { test as base, type Page } from '@playwright/test';

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000';
const CONTRACTOR_URL = process.env.CONTRACTOR_URL ?? 'http://localhost:3001';
const ADMIN_URL = process.env.ADMIN_URL ?? 'http://localhost:3002';

async function performLogin(
  page: Page,
  loginUrl: string,
  email: string,
  password: string
): Promise<void> {
  await page.goto(loginUrl);
  await page.getByTestId('login-email').fill(email);
  await page.getByTestId('login-password').fill(password);
  await page.getByTestId('login-submit').click();
}

export const test = base.extend<{
  loginAsInspector: () => Promise<void>;
  loginAsContractor: () => Promise<void>;
  loginAsAdmin: () => Promise<void>;
}>({
  loginAsInspector: async ({ page }, use) => {
    await use(async () => {
      await performLogin(
        page,
        `${BASE_URL}/login`,
        'inspector@example.com',
        'inspector123'
      );
    });
  },

  loginAsContractor: async ({ page }, use) => {
    await use(async () => {
      await performLogin(
        page,
        `${CONTRACTOR_URL}/login`,
        'contractor@example.com',
        'contractor123'
      );
    });
  },

  loginAsAdmin: async ({ page }, use) => {
    await use(async () => {
      await performLogin(
        page,
        `${ADMIN_URL}/login`,
        'admin@example.com',
        'admin123'
      );
    });
  },
});

export { expect } from '@playwright/test';
