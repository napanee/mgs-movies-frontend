import type { BandMovie } from '~/api/bands';

import styles from './BandItem.module.css';

// Matches the carousel: 2 images per view on phones up to 7 on wide screens, each between 16px gaps and a
// 20px sliver of the neighbours on both sides.
const ITEM_SIZES = [
	'(min-width: 2500px) calc((100vw - 168px) / 7)',
	'(min-width: 2100px) calc((100vw - 152px) / 6)',
	'(min-width: 1700px) calc((100vw - 136px) / 5)',
	'(min-width: 1000px) calc((100vw - 120px) / 4)',
	'(min-width: 720px) calc((100vw - 104px) / 3)',
	'calc((100vw - 88px) / 2)',
].join(', ');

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
