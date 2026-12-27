export interface ImageSources {
	src: string;
	srcSet?: string;
}

// Widths must be allowed by the API (IMAGE_WIDTHS in mgs-movies-service).
export function getImageSources(url: string, widths: number[]): ImageSources {
	if (url.endsWith('.svg')) {
		return { src: url };
	}

	const variants = widths.map((width) => ({ url: url.replace(/\.[^./]+$/, `_w${width}.webp`), width }));

	return {
		src: variants[variants.length - 1].url,
		srcSet: variants.map(({ url: variantUrl, width }) => `${variantUrl} ${width}w`).join(', '),
	};
}
