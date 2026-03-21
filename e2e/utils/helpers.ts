import type { Page } from '@playwright/test';

/**
 * Fill login form - uses getByTestId with getByPlaceholder fallback for resilience.
 * @param baseUrl - optional full URL (e.g. http://localhost:3000) when page has no baseURL
 */
export async function fillLoginForm(
  page: Page,
  email: string,
  password: string,
  baseUrl?: string
): Promise<void> {
  const loginUrl = baseUrl ? `${baseUrl}/login` : '/login';
  await page.goto(loginUrl, { waitUntil: 'load', timeout: 30000 });
  await page.getByRole('button', { name: /войти/i }).or(page.getByTestId('login-submit')).first().waitFor({ state: 'visible', timeout: 25000 });
  const emailInput = page.getByTestId('login-email').or(page.getByPlaceholder(/электронная почта/i));
  const passwordInput = page.getByTestId('login-password').or(page.getByPlaceholder(/пароль/i));
  const submitBtn = page.getByTestId('login-submit').or(page.getByRole('button', { name: /войти/i }));
  await emailInput.first().fill(email);
  await passwordInput.first().fill(password);
  await submitBtn.first().click();
  await page.waitForLoadState('networkidle');
}
