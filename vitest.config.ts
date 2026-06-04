import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    passWithNoTests: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      reportsDirectory: './coverage',
      exclude: [
        '**/node_modules/**',
        '**/dist/**',
        '**/*.d.ts',
        'vitest.config.ts',
        'eslint.config.mjs',
      ],
    },
    include: ['packages/**/*.test.ts', 'packages/**/*.spec.ts'],
  },
});
