import { createServerFn } from '@tanstack/react-start';

import { getApiUrl } from '~/config.server';
import { query } from '~/graphql/client.server';
import { HomeDocument } from '~/graphql/generated';

export const getHomeSlides = createServerFn({ method: 'GET' }).handler(async () => {
	const { movies } = await query(HomeDocument);
	const apiUrl = getApiUrl();

	return movies.edges.flatMap(({ node }) =>
		node.backdropUrl && node.logoUrl
			? [
					{
						id: node.id,
						title: node.title,
						backdropUrl: `${apiUrl}${node.backdropUrl}`,
						logoUrl: `${apiUrl}${node.logoUrl}`,
					},
				]
			: []
	);
});
