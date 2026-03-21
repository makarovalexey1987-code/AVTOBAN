import { defineConfig, devices } from '@playwright/test';

require('dotenv').config();

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000';
const CONTRACTOR_URL = process.env.CONTRACTOR_URL ?? 'http://localhost:3001';
const ADMIN_URL = process.env.ADMIN_URL ?? 'http://localhost:3002';

export default defineConfig({
  testDir: './specs',
  timeout: 60_000,
  retries: 1,
  workers: 4,
  globalSetup: './global-setup.ts',
  projects: [
    {
      name: 'inspector',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: BASE_URL,
      },
    },
    {
      name: 'contractor',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: CONTRACTOR_URL,
      },
    },
    {
      name: 'admin',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: ADMIN_URL,
      },
    },
  ],
});
