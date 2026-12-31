import js from '@eslint/js';
import globals from 'globals';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      'dist/**',
      'dev-dist/**',
      'node_modules/**',
      'coverage/**',
      'playwright-report/**',
      'test-results/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx}', 'tests/**/*.{ts,tsx}'],
    ...jsxA11y.flatConfigs.strict,
    ...reactHooks.configs.flat['recommended-latest'],
    languageOptions: {
      ...jsxA11y.flatConfigs.strict.languageOptions,
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.es2022,
      },
    },
    plugins: {
      ...jsxA11y.flatConfigs.strict.plugins,
      ...reactHooks.configs.flat['recommended-latest'].plugins,
    },
    rules: {
      ...jsxA11y.flatConfigs.strict.rules,
      ...reactHooks.configs.flat['recommended-latest'].rules,
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-script-url': 'error',
      'no-restricted-syntax': [
        'error',
        {
          selector: 'JSXAttribute[name.name="dangerouslySetInnerHTML"]',
          message: "dangerouslySetInnerHTML is banned by Aubbie's Appetite security policy (SEC-01).",
        },
        {
          selector: 'NewExpression[callee.name="RegExp"]',
          message: 'Dynamic new RegExp(...) is banned in src/ to prevent ReDoS/SyntaxError (SEC-02).',
        },
        {
          selector: 'CallExpression[callee.name="RegExp"]',
          message: 'Dynamic RegExp(...) is banned in src/ to prevent ReDoS/SyntaxError (SEC-02).',
        },
        {
          selector: 'AssignmentExpression[left.property.name="innerHTML"]',
          message: 'Direct innerHTML assignment is banned (SEC-01).',
        },
        {
          selector: 'AssignmentExpression[left.property.name="outerHTML"]',
          message: 'Direct outerHTML assignment is banned (SEC-01).',
        },
      ],
    },
  },
);
