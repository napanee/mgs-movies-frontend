import { createServerFn } from '@tanstack/react-start';

import { getImageSources } from '~/api/image';
import { getApiUrl } from '~/config.server';
import { query } from '~/graphql/client.server';
import { HomeDocument } from '~/graphql/generated';

const BACKDROP_WIDTHS = [780, 1280, 1920];
const LOGO_WIDTHS = [342, 500, 780, 1280];

export const getHomeSlides = createServerFn({ method: 'GET' }).handler(async () => {
	const { movies } = await query(HomeDocument);
	const apiUrl = getApiUrl();

	return movies.edges.flatMap(({ node }) =>
		node.backdropUrl && node.logoUrl
			? [
					{
						id: node.id,
						title: node.title,
						backdrop: getImageSources(`${apiUrl}${node.backdropUrl}`, BACKDROP_WIDTHS),
						logo: getImageSources(`${apiUrl}${node.logoUrl}`, LOGO_WIDTHS),
					},
				]
			: []
	);
});
