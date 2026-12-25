import type { CSSProperties } from 'react';

import { Autoplay, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';

import styles from './HomeSlider.module.css';

const DELAY = 3500;
const SPEED = 1000;

export interface Slide {
	backdropUrl: string;
	id: number;
	logoUrl: string;
	title: string;
}

interface HomeSliderProps {
	slides: Slide[];
}

export function HomeSlider({ slides }: HomeSliderProps) {
	const style = { '--delay': `${DELAY}ms`, '--speed': `${SPEED}ms` } as CSSProperties;

	return (
		<div className={styles.slider} style={style}>
			<Swiper
				allowTouchMove={false}
				autoplay={{ delay: DELAY, disableOnInteraction: true }}
				loop
				modules={[Autoplay, Pagination]}
				pagination
				speed={SPEED}
			>
				{slides.map((slide, index) => (
					<SwiperSlide key={slide.id}>
						<img
							alt=""
							className={styles.backdrop}
							fetchPriority={index === 0 ? 'high' : undefined}
							loading={index === 0 ? 'eager' : 'lazy'}
							src={slide.backdropUrl}
						/>
						<img alt={slide.title} className={styles.logo} src={slide.logoUrl} />
					</SwiperSlide>
				))}
			</Swiper>
		</div>
	);
}
