import type { TypedDocumentNode } from '@graphql-typed-document-node/core';
import type { GraphQLFormattedError } from 'graphql';

import { print } from 'graphql';

import { getApiUrl } from '~/config.server';

interface GraphQLResponse<TResult> {
	data?: TResult;
	errors?: GraphQLFormattedError[];
}

export async function query<TResult, TVariables extends Record<string, unknown>>(
	document: TypedDocumentNode<TResult, TVariables>,
	...[variables]: TVariables extends Record<string, never> ? [] : [TVariables]
): Promise<TResult> {
	const response = await fetch(`${getApiUrl()}/graphql`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ query: print(document), variables }),
	});

	if (!response.ok) {
		throw new Error(`GraphQL request failed with status ${response.status}`);
	}

	const { data, errors } = (await response.json()) as GraphQLResponse<TResult>;

	if (errors?.length || !data) {
		throw new Error(errors?.map((error) => error.message).join('; ') ?? 'GraphQL response contains no data');
	}

	return data;
}
