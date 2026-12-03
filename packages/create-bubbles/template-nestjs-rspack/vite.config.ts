import { defineConfig } from 'vite-plus'

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    projects: [
      {
        extends: true,
        test: { name: 'unit', include: ['src/**/*.spec.ts'] },
      },
      {
        extends: true,
        test: { name: 'e2e', include: ['test/**/*.e2e-spec.ts'] },
      },
    ],
  },
  lint: {
    env: { node: true },
    ignorePatterns: ['.agents/**', '.vite-hooks/_/**', 'coverage/**', 'dist/**', '.spaces/**'],
    options: { typeAware: true, typeCheck: true },
  },
  fmt: {
    singleQuote: true,
    trailingComma: 'all',
    ignorePatterns: [
      '.agents/**',
      '.vite-hooks/_/**',
      'AGENTS.md',
      'coverage/**',
      'dist/**',
      '.spaces/**',
    ],
  },
  staged: {
    '*': 'vp check --fix --no-error-on-unmatched-pattern',
  },
})
