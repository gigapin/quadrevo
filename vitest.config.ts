import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
    environment: 'node',
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.test.ts'],
      reporter: ['text', 'html', 'lcov'],
      // Apply the coverage target separately to domain and application code in the modules.
      thresholds: {
        'src/modules/**/*.{domain,types,errors,events}.ts': {
          lines: 85, functions: 85, branches: 85, statements: 85,
        },
        'src/modules/**/*.{service,policy}.ts': {
          lines: 85, functions: 85, branches: 85, statements: 85,
        },
      },
    },
  },
});
