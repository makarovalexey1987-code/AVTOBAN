/**
 * E2E global setup - verifies that test users exist.
 * Run before tests: docker compose exec backend python manage.py seed_reference_data
 * And: docker compose exec backend python manage.py generate_mock_data
 */
import { chromium } from '@playwright/test';

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000';

async function globalSetup() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  try {
    await page.goto(`${BASE_URL}/login`, { timeout: 10000 });
    await page.getByTestId('login-email').or(page.getByPlaceholder(/электронная почта/i)).first().fill('inspector@example.com');
    await page.getByTestId('login-password').or(page.getByPlaceholder(/пароль/i)).first().fill('inspector123');
    await page.getByTestId('login-submit').or(page.getByRole('button', { name: /войти/i })).first().click();
    await page.waitForURL(/\/(dashboard|defects|objects)/, { timeout: 5000 });
    console.log('E2E setup: test users OK');
  } catch {
    console.warn(
      '\n=== E2E: Test users not found. Run before tests ===\n' +
      '  docker compose -f docker/docker-compose.yml -f docker/docker-compose.dev.yml exec backend python manage.py seed_reference_data\n' +
      '  docker compose -f docker/docker-compose.yml -f docker/docker-compose.dev.yml exec backend python manage.py generate_mock_data\n' +
      '=== Or use: make seed && make mock ===\n'
    );
  } finally {
    await browser.close();
  }
}

export default globalSetup;
