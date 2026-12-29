import { defineConfig } from 'oxlint';

export default defineConfig({
  categories: {
    correctness: 'warn',
  },
  plugins: ['typescript', 'unicorn', 'oxc'],
  rules: {
    'eslint/no-unused-vars': 'error',
    'no-unused-labels': 'off',
  },
  ignorePatterns: ['**/dist/**', '**/dist-ssr/**', '**/coverage/**', '**/temp/**'],
});
