import js from '@eslint/js';
import globals from 'globals';

export default [
  js.configs.recommended,
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.es2021,
      },
    },
    rules: {
      'linebreak-style': ['error', 'unix'],
      'no-shadow': 'error',
      'no-unused-vars': ['error', { caughtErrors: 'none' }],
    },
  },
  {
    files: ['test/**/*.spec.js'],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.mocha,
        chai: 'readonly',
      },
    },
  },
  {
    files: ['dev/**/*.js', 'test/runner.js'],
    languageOptions: {
      sourceType: 'commonjs',
      globals: {
        ...globals.node,
      },
    },
  },
];
