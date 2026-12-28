import { createServerFn } from '@tanstack/react-start';

import type { ImageSources } from '~/api/image';
import { getImageSources } from '~/api/image';
import { getApiUrl } from '~/config.server';
import { query } from '~/graphql/client.server';
import { BandDocument, type MoviesOrderEnum } from '~/graphql/generated';

const BAND_SIZE = 20;
const BACKDROP_WIDTHS = [342, 500, 780];

interface BandConfig {
	// Genre name as stored in the API; without it the band lists all movies.
	genre?: string;
	id: string;
	order: MoviesOrderEnum;
	title: string;
}

const BANDS: BandConfig[] = [
	{ id: 'recent', title: 'Zuletzt hinzugefügt', order: 'CREATED_AT_DESC' },
	{ id: 'released', title: 'Neuerscheinungen', order: 'RELEASE_DATE_DESC' },
	{ id: 'action', title: 'Action', genre: 'Action', order: 'CREATED_AT_DESC' },
	{ id: 'comedy', title: 'Komödie', genre: 'Komödie', order: 'CREATED_AT_DESC' },
	{ id: 'thriller', title: 'Thriller', genre: 'Thriller', order: 'CREATED_AT_DESC' },
];

export interface BandMovie {
	backdrop: ImageSources;
	id: number;
	title: string;
}

export interface Band {
	id: string;
	movies: BandMovie[];
	title: string;
}

export const getBands = createServerFn({ method: 'GET' }).handler(async (): Promise<Band[]> => {
	const apiUrl = getApiUrl();
	const bands = await Promise.all(
		BANDS.map(async ({ genre, id, order, title }) => {
			const { movies } = await query(BandDocument, { genre, limit: BAND_SIZE, order });

			return {
				id,
				title,
				movies: movies.edges.flatMap(({ node }) =>
					node.logoBackdropUrl
						? [
								{
									id: node.id,
									title: node.title,
									backdrop: getImageSources(`${apiUrl}${node.logoBackdropUrl}`, BACKDROP_WIDTHS),
								},
							]
						: []
				),
			};
		})
	);

	// A genre without matching movies would only show an empty band.
	return bands.filter((band) => band.movies.length > 0);
});
