import type { Band } from '~/api/bands';
import { Carousel } from '~/components/carousel/Carousel';
import type { Slide } from '~/components/home-slider/HomeSlider';
import { HomeSlider } from '~/components/home-slider/HomeSlider';

import { BandItem } from './BandItem';

import styles from './HomePage.module.css';

interface HomePageProps {
	bands: Band[];
	slides: Slide[];
}

export function HomePage({ bands, slides }: HomePageProps) {
	return (
		<>
			<header className={styles.header}>
				<h1 className={styles.title}>Meine Mediathek</h1>
			</header>
			<section aria-label="Neu in der Sammlung" className={styles.slider}>
				<HomeSlider slides={slides} />
			</section>
			<main className={styles.main}>
				{bands.map((band) => (
					<Carousel key={band.id} title={band.title}>
						{band.movies.map((movie) => (
							<BandItem key={movie.id} movie={movie} />
						))}
					</Carousel>
				))}
			</main>
		</>
	);
}
