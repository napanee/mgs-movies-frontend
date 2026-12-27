import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { Autoplay, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';

import type { ImageSources } from '~/api/image';

import styles from './HomeSlider.module.css';

const DELAY = 3500;
const SPEED = 1000;
// Rendered widths from the CSS. A 16:9 backdrop covering 75vh is 133vh wide.
const BACKDROP_SIZES = 'max(100vw, 133vh)';
const LOGO_SIZES = 'clamp(300px, 50vw, 500px)';
// Narrow screens get a 2:3 crop instead of the 16:9 backdrop, which is mostly cut off there.
const PORTRAIT_MEDIA = '(max-aspect-ratio: 3/5)';
const PORTRAIT_SIZES = 'max(100vw, 50vh)';

export interface Slide {
	backdrop: ImageSources;
	backdropPortrait: ImageSources;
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
										<source media={PORTRAIT_MEDIA} sizes={PORTRAIT_SIZES} srcSet={slide.backdropPortrait.srcSet} />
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
