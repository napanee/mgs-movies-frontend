import { createFileRoute } from '@tanstack/react-router';

import { getBands } from '~/api/bands';
import { getHomeSlides } from '~/api/home';
import { HomePage } from '~/components/home/HomePage';

export const Route = createFileRoute('/')({
	loader: async () => {
		const [slides, bands] = await Promise.all([getHomeSlides(), getBands()]);

		return { slides, bands };
	},
	component: Home,
});

function Home() {
	const { slides, bands } = Route.useLoaderData();

	return <HomePage bands={bands} slides={slides} />;
}
