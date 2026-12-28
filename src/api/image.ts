export interface ImageSources {
	src: string;
	srcSet?: string;
}

const toVariantUrl = (url: string, size: string) => url.replace(/\.[^./]+$/, `_${size}.webp`);

// Widths must be allowed by the API (IMAGE_WIDTHS in mgs-movies-service).
export function getImageSources(url: string, widths: number[]): ImageSources {
	if (url.endsWith('.svg')) {
		return { src: url };
	}

	const variants = widths.map((width) => ({ url: toVariantUrl(url, `w${width}`), width }));

	return {
		src: variants[variants.length - 1].url,
		srcSet: variants.map(({ url: variantUrl, width }) => `${variantUrl} ${width}w`).join(', '),
	};
}
