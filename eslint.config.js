import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import pluginVue from 'eslint-plugin-vue'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  {
    ignores: [
      '**/dist',
      '**/node_modules',
      '**/coverage',
      '**/test-results',
      '**/playwright-report',
      '**/.nuxt',
      '**/.output',
      '**/.data',
      '.claude',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...pluginVue.configs['flat/recommended'],
  {
    files: ['**/*.vue'],
    languageOptions: { parserOptions: { parser: tseslint.parser } },
  },
  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      'no-console': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/consistent-type-imports': 'error',
      'vue/multi-word-component-names': 'off',
      'vue/require-default-prop': 'off',
    },
  },
  {
    files: [
      '**/playground/**',
      '**/*.test.ts',
      '**/tests/**',
      '**/e2e/**',
      'apps/**',
      '**/scripts/**',
    ],
    rules: { 'no-console': 'off', 'vue/one-component-per-file': 'off' },
  },
  {
    files: ['apps/docs/app/components/doc/CodeBlock.vue'],
    rules: { 'vue/no-v-html': 'off' },
  },
  prettier,
)
