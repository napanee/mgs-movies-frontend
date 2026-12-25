import { createFileRoute } from '@tanstack/react-router';

import { getHomeSlides } from '~/api/home';
import { HomeSlider } from '~/components/home-slider/HomeSlider';

export const Route = createFileRoute('/')({
	loader: () => getHomeSlides(),
	component: Home,
});

function Home() {
	const slides = Route.useLoaderData();

	return <HomeSlider slides={slides} />;
}
