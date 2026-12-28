// Flat ESLint config. Formatting is owned by Prettier; Oxlint (.oxlintrc.json)
// is the fast first pass. ESLint here adds what neither can: type-aware rules
// (typescript-eslint *TypeChecked), import ordering, React Hooks/Refresh checks
// and a few house-style rules. `eslint-plugin-oxlint` and `eslint-config-prettier`
// run last to switch off everything Oxlint or Prettier already handle.
import { defineConfig, globalIgnores } from 'eslint/config';
import js from '@eslint/js';
import globals from 'globals';
import stylistic from '@stylistic/eslint-plugin';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import { flatConfigs as importX } from 'eslint-plugin-import-x';
import oxlint from 'eslint-plugin-oxlint';
import prettier from 'eslint-config-prettier';
import path from 'node:path';

export default defineConfig(
	globalIgnores(['.output', '.nitro', 'coverage', 'src/graphql/generated.ts', 'src/routeTree.gen.ts']),

	// --- TypeScript base + type-aware ---
	{
		files: ['**/*.{ts,tsx}'],
		extends: [
			js.configs.recommended,
			...tseslint.configs.recommendedTypeChecked,
			...tseslint.configs.stylisticTypeChecked,
		],
		languageOptions: {
			ecmaVersion: 2024,
			// Node is the safe baseline (server code, tooling configs). Browser
			// globals are layered on top for app code further down.
			globals: { ...globals.node },
			parserOptions: {
				projectService: {
					// Root tooling configs aren't covered by the app tsconfig.
					allowDefaultProject: ['*.config.ts', '*.config.js'],
				},
				tsconfigRootDir: import.meta.dirname,
			},
		},
		rules: {
			// House style.
			'arrow-body-style': ['error', 'as-needed'],
			'consistent-return': 'error',
			'no-console': 'warn',
			'no-nested-ternary': 'error',
			'max-lines': ['error', { max: 100000, skipBlankLines: true, skipComments: true }],
			'@typescript-eslint/array-type': ['error', { default: 'array-simple' }],
			'@typescript-eslint/naming-convention': [
				'warn',
				{
					selector: 'variable',
					types: ['boolean'],
					format: ['PascalCase'],
					prefix: ['can', 'has', 'is', 'should', 'was', 'did', 'will'],
				},
			],
		},
	},

	// --- Import ordering (Prettier doesn't sort; Oxlint only partly) ---
	importX.recommended,
	importX.typescript,
	{
		files: ['**/*.{ts,tsx}'],
		settings: {
			'import-x/resolver': {
				typescript: {
					alwaysTryTypes: true,
					project: ['tsconfig.json'],
				},
			},
		},
		rules: {
			'import-x/newline-after-import': ['error', { count: 1 }],
			'import-x/no-duplicates': ['error', { considerQueryString: true }],
			'import-x/order': [
				'error',
				{
					'alphabetize': { order: 'asc', caseInsensitive: true },
					'groups': ['type', 'builtin', 'external', 'internal', 'parent', 'sibling', 'index', 'unknown'],
					'pathGroups': [
						{ pattern: '~/**', group: 'internal', position: 'before' },
						{ pattern: '*.css', patternOptions: { matchBase: true }, group: 'unknown', position: 'after' },
					],
					'pathGroupsExcludedImportTypes': ['builtin'],
					'distinctGroup': true,
					'newlines-between': 'always',
				},
			],
		},
	},

	// --- React app code only: server-only modules (*.server.ts) keep the Node globals ---
	{
		files: ['src/**/*.{ts,tsx}'],
		ignores: ['src/**/*.server.ts'],
		languageOptions: {
			globals: { ...globals.browser },
		},
		plugins: {
			'react-hooks': reactHooks,
			'react-refresh': reactRefresh,
		},
		rules: {
			'react-hooks/rules-of-hooks': 'error',
			'react-hooks/exhaustive-deps': 'warn',
			'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
		},
	},

	// Route modules export loaders, headers and error boundaries next to the component.
	{
		files: ['src/routes/**/*.{ts,tsx}'],
		rules: { 'react-refresh/only-export-components': 'off' },
	},

	// Tests lean on loosely-typed mocks; node:test suites return promises that the runner awaits.
	{
		files: ['**/*.test.{ts,tsx}'],
		rules: { '@typescript-eslint/no-unsafe-assignment': 'off', '@typescript-eslint/no-floating-promises': 'off' },
	},

	// This config re-exports plugin defaults under named identifiers.
	{
		files: ['eslint.config.js'],
		rules: {
			'import-x/no-named-as-default': 'off',
			'import-x/no-named-as-default-member': 'off',
		},
	},

	{
		files: ['src/**/*.{ts,tsx}'],
		plugins: {
			'@stylistic': stylistic,
		},
		rules: {
			'@stylistic/arrow-parens': ['error', 'always'],
			'@stylistic/brace-style': ['error', '1tbs'],
			'@stylistic/comma-dangle': [
				'error',
				{
					arrays: 'always-multiline',
					objects: 'always-multiline',
					imports: 'always-multiline',
					exports: 'always-multiline',
					functions: 'never',
					enums: 'always-multiline',
				},
			],
			'@stylistic/indent': ['error', 'tab'],
			'@stylistic/indent-binary-ops': ['error', 'tab'],
			'@stylistic/jsx-indent-props': ['error', 'tab'],
			'@stylistic/jsx-one-expression-per-line': [
				'error',
				{
					allow: 'non-jsx',
				},
			],
			'@stylistic/jsx-quotes': ['error', 'prefer-double'],
			'@stylistic/max-len': [
				'error',
				{
					code: 120,
					ignoreComments: true,
					ignoreUrls: true,
					tabWidth: 2,
				},
			],
			'@stylistic/member-delimiter-style': [
				'error',
				{
					multiline: {
						delimiter: 'semi',
						requireLast: true,
					},
					singleline: {
						delimiter: 'semi',
						requireLast: false,
					},
					multilineDetection: 'brackets',
				},
			],
			'@stylistic/no-multi-spaces': ['error'],
			'@stylistic/no-multiple-empty-lines': [
				'error',
				{
					max: 2,
					maxBOF: 0,
					maxEOF: 1,
				},
			],
			'@stylistic/no-tabs': [
				'error',
				{
					allowIndentationTabs: true,
				},
			],
			'@stylistic/object-curly-newline': [
				'error',
				{
					multiline: true,
					consistent: true,
				},
			],
			'@stylistic/object-curly-spacing': ['error', 'always'],
			'@stylistic/padded-blocks': ['error', 'never'],
			'@stylistic/padding-line-between-statements': [
				'error',
				{ blankLine: 'always', prev: ['const', 'let', 'if', 'for'], next: '*' },
				{ blankLine: 'any', prev: ['const', 'let'], next: ['const', 'let'] },
				{ blankLine: 'always', prev: '*', next: ['if', 'return'] },
			],
			'@stylistic/quotes': ['error', 'single'],
			'@stylistic/semi': ['error', 'always'],
		},
	},

	// Plain JS (this config, etc.) and tooling config files (vite.config.ts) aren't
	// part of the app tsconfig, so type-aware rules can't run reliably on them.
	{
		files: ['**/*.js', '**/*.config.ts', 'codegen.ts'],
		extends: [tseslint.configs.disableTypeChecked],
	},

	// Keep last: silence rules Oxlint owns, then everything Prettier formats.
	...oxlint.buildFromOxlintConfigFile(path.join(import.meta.dirname, '.oxlintrc.json')),
	prettier
);
