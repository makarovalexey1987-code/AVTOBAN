/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  base: '/admin/',
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3002,
    host: true,
    warmup: {
      clientFiles: ['./src/main.tsx', './src/App.tsx'],
    },
    proxy: {
      '/api': {
        target: process.env.API_PROXY_TARGET || 'http://localhost:8000',
        changeOrigin: true,
      },
      '/media': {
        target: process.env.API_PROXY_TARGET || 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/**/*.spec.{ts,tsx}',
        'src/test/**',
        'src/main.tsx',
        'src/App.tsx',
        'src/vite-env.d.ts',
        'src/app/router/**',
        'src/app/providers/**',
        'src/**/*.d.ts',
        'src/shared/types/**',
        'src/features/admin/types.ts',
        'src/features/admin/api.ts',
        'src/features/admin/index.ts',
        'src/features/auth/api.ts',
        'src/shared/api/**',
        'src/shared/lib/analyticsApi.ts',
        'src/shared/lib/utils.ts',
        'src/shared/ui/Chips.tsx',
        'src/shared/ui/DropdownMenu.tsx',
        'src/shared/ui/FilterChips.tsx',
        'src/shared/ui/FilterPresets.tsx',
        'src/shared/ui/Skeleton.tsx',
        'src/shared/ui/Stepper.tsx',
        'src/shared/ui/Toast.tsx',
        'src/shared/ui/ViewToggle.tsx',
        'src/shared/ui/FiltersPanel.tsx',
        'src/shared/ui/Layout/Breadcrumbs.tsx',
        'src/shared/ui/Spinner.tsx',
        '**/node_modules/**',
      ],
    },
  },
});
