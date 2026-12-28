import type { BandMovie } from '~/api/bands';

import styles from './BandItem.module.css';

// Matches the items per view of the carousel: 4 on the 1272px wide desktop layout, 3 on tablets and 2 on phones.
const ITEM_SIZES = '(min-width: 1000px) 306px, (min-width: 720px) 33vw, calc((100vw - 92px) / 2)';

interface BandItemProps {
	movie: BandMovie;
}

export function BandItem({ movie }: BandItemProps) {
	return (
		<li className={styles.item} title={movie.title}>
			<img
				alt={movie.title}
				className={styles.backdrop}
				decoding="async"
				draggable={false}
				loading="lazy"
				sizes={ITEM_SIZES}
				src={movie.backdrop.src}
				srcSet={movie.backdrop.srcSet}
			/>
		</li>
	);
}
