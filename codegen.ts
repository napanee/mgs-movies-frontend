import type { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
	overwrite: true,
	// Copy of the API schema. Update it with `pnpm generate:schema` in mgs-movies-service.
	schema: 'schema.graphql',
	documents: 'src/**/*.graphql',
	generates: {
		'src/graphql/generated.ts': {
			plugins: ['typescript', 'typescript-operations', 'typed-document-node'],
			config: {
				skipTypename: true,
				avoidOptionals: {
					field: true,
					inputValue: false,
					defaultValue: true,
				},
				scalars: {
					ID: 'number',
				},
			},
		},
	},
};

export default config;
