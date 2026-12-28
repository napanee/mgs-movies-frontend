import { ChevronLeft, ChevronRight } from 'lucide-react';
import { type PointerEvent, type ReactNode, useEffect, useRef, useState } from 'react';

import styles from './Carousel.module.css';

interface CarouselProps {
	children: ReactNode;
	title: string;
}

function prefersReducedMotion(): boolean {
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function Carousel({ children, title }: CarouselProps) {
	const listRef = useRef<HTMLUListElement>(null);
	const [scrollState, setScrollState] = useState({ canScrollBack: false, canScrollForward: false });

	useEffect(() => {
		const list = listRef.current;

		if (!list) {
			return undefined;
		}

		const updateScrollState = () => {
			const canScrollBack = list.scrollLeft > 1;
			const canScrollForward = list.scrollLeft + list.clientWidth < list.scrollWidth - 1;

			setScrollState((current) =>
				current.canScrollBack === canScrollBack && current.canScrollForward === canScrollForward
					? current
					: { canScrollBack, canScrollForward }
			);
		};
		// Also fires once on observe, which sets the initial state.
		const observer = new ResizeObserver(updateScrollState);

		observer.observe(list);
		list.addEventListener('scroll', updateScrollState, { passive: true });

		return () => {
			observer.disconnect();
			list.removeEventListener('scroll', updateScrollState);
		};
	}, []);

	// Mouse users drag the list; touch and pen already scroll natively.
	const dragRef = useRef<{ startX: number; startScrollLeft: number } | null>(null);
	const [isDragging, setIsDragging] = useState(false);

	const handlePointerDown = (event: PointerEvent<HTMLUListElement>) => {
		if (event.pointerType !== 'mouse' || event.button !== 0) {
			return;
		}

		dragRef.current = { startX: event.clientX, startScrollLeft: event.currentTarget.scrollLeft };
		event.currentTarget.setPointerCapture(event.pointerId);
		setIsDragging(true);
	};

	const handlePointerMove = (event: PointerEvent<HTMLUListElement>) => {
		if (dragRef.current) {
			event.currentTarget.scrollLeft = dragRef.current.startScrollLeft - (event.clientX - dragRef.current.startX);
		}
	};

	const endDrag = () => {
		dragRef.current = null;
		setIsDragging(false);
	};

	// One click scrolls exactly one group of items, so the next group starts at the left edge of the content.
	const scrollByPage = (direction: -1 | 1) => {
		const list = listRef.current;
		const firstItem = list?.firstElementChild;

		if (list && firstItem) {
			const listStyle = getComputedStyle(list);
			const gap = parseFloat(listStyle.columnGap) || 0;
			const itemsPerView = parseInt(listStyle.getPropertyValue('--items-per-view'), 10) || 1;

			list.scrollBy({
				left: direction * itemsPerView * (firstItem.getBoundingClientRect().width + gap),
				behavior: prefersReducedMotion() ? 'instant' : 'smooth',
			});
		}
	};

	const { canScrollBack, canScrollForward } = scrollState;

	return (
		<section aria-label={title} className={styles.carousel}>
			<h2 className={styles.heading}>{title}</h2>
			<div className={styles.viewport}>
				{canScrollBack && (
					<button
						aria-label={`${title}: zurück blättern`}
						className={`${styles.edge} ${styles.back}`}
						onClick={() => scrollByPage(-1)}
						type="button"
					>
						<span className={styles.pill}>
							<ChevronLeft size={20} />
						</span>
					</button>
				)}
				<ul
					className={isDragging ? `${styles.list} ${styles.dragging}` : styles.list}
					onPointerCancel={endDrag}
					onPointerDown={handlePointerDown}
					onPointerMove={handlePointerMove}
					onPointerUp={endDrag}
					ref={listRef}
				>
					{children}
				</ul>
				{canScrollForward && (
					<button
						aria-label={`${title}: weiter blättern`}
						className={`${styles.edge} ${styles.forward}`}
						onClick={() => scrollByPage(1)}
						type="button"
					>
						<span className={styles.pill}>
							<ChevronRight size={20} />
						</span>
					</button>
				)}
			</div>
		</section>
	);
}
