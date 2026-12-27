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

// Center crops; sizes must be allowed by the API (IMAGE_CROPS in mgs-movies-service).
export function getCropSources(url: string, crops: Array<[width: number, height: number]>): ImageSources {
	const variants = crops.map(([width, height]) => ({ url: toVariantUrl(url, `${width}x${height}`), width }));

	return {
		src: variants[variants.length - 1].url,
		srcSet: variants.map(({ url: variantUrl, width }) => `${variantUrl} ${width}w`).join(', '),
	};
}
