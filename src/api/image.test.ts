import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { getImageSources } from './image.ts';

describe('getImageSources', () => {
	it('builds a webp srcset with the largest variant as src', () => {
		const sources = getImageSources('http://api/media/ab/cdef/file.jpg', [342, 780]);

		assert.equal(sources.src, 'http://api/media/ab/cdef/file_w780.webp');
		assert.equal(
			sources.srcSet,
			'http://api/media/ab/cdef/file_w342.webp 342w, http://api/media/ab/cdef/file_w780.webp 780w'
		);
	});

	it('returns svg files unchanged', () => {
		assert.deepEqual(getImageSources('http://api/media/logo.svg', [342]), { src: 'http://api/media/logo.svg' });
	});
});
