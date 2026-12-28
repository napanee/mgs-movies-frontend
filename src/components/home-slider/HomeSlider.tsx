import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { Autoplay, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';

import type { ImageSources } from '~/api/image';

import styles from './HomeSlider.module.css';

const DELAY = 3500;
const SPEED = 1000;
// Rendered widths from the CSS: the slider fills the 1320px page minus 2 × 24px padding.
const BACKDROP_SIZES = '(min-width: 1320px) 1272px, calc(100vw - 48px)';
const LOGO_SIZES = '(min-width: 1320px) 500px, 50vw';

export interface Slide {
	backdrop: ImageSources;
	id: number;
	logo: ImageSources;
	title: string;
}

interface HomeSliderProps {
	slides: Slide[];
}

export function HomeSlider({ slides }: HomeSliderProps) {
	const style = { '--delay': `${DELAY}ms`, '--speed': `${SPEED}ms` } as CSSProperties;
	const firstBackdropRef = useRef<HTMLImageElement>(null);
	// Other slides load after the first backdrop, so they don't compete with it for bandwidth.
	const [isFirstBackdropLoaded, setIsFirstBackdropLoaded] = useState(false);

	useEffect(() => {
		// Already loaded before hydration, so onLoad will not fire.
		if (firstBackdropRef.current?.complete) {
			setIsFirstBackdropLoaded(true);
		}
	}, []);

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
				{slides.map((slide, index) => {
					const isFirst = index === 0;

					return (
						<SwiperSlide key={slide.id}>
							{(isFirst || isFirstBackdropLoaded) && (
								<>
									<picture>
										<img
											alt=""
											className={styles.backdrop}
											fetchPriority={isFirst ? 'high' : undefined}
											loading={isFirst ? 'eager' : 'lazy'}
											onLoad={isFirst ? () => setIsFirstBackdropLoaded(true) : undefined}
											ref={isFirst ? firstBackdropRef : undefined}
											sizes={BACKDROP_SIZES}
											src={slide.backdrop.src}
											srcSet={slide.backdrop.srcSet}
										/>
									</picture>
									<img
										alt={slide.title}
										className={styles.logo}
										loading={isFirst ? 'eager' : 'lazy'}
										sizes={LOGO_SIZES}
										src={slide.logo.src}
										srcSet={slide.logo.srcSet}
									/>
								</>
							)}
						</SwiperSlide>
					);
				})}
			</Swiper>
		</div>
	);
}
