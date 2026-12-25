import handler, { createServerEntry } from '@tanstack/react-start/server-entry';

import { getApiUrl } from '~/config.server';

function getSecurityHeaders(): Record<string, string> {
	const contentSecurityPolicy = [
		"default-src 'self'",
		"script-src 'self' 'unsafe-inline'",
		"style-src 'self' 'unsafe-inline'",
		"connect-src 'self'",
		"font-src 'self'",
		"frame-src 'none'",
		`img-src 'self' data: ${new URL(getApiUrl()).origin}`,
	].join('; ');
	const securityHeaders: Record<string, string> = {
		'Content-Security-Policy': contentSecurityPolicy,
		'X-Content-Type-Options': 'nosniff',
	};

	if (process.env.NODE_ENV === 'production') {
		securityHeaders['Strict-Transport-Security'] = 'max-age=31536000';
	}

	return securityHeaders;
}

export default createServerEntry({
	async fetch(request, options) {
		const response = await handler.fetch(request, options);
		const headers = new Headers(response.headers);

		for (const [name, value] of Object.entries(getSecurityHeaders())) {
			headers.set(name, value);
		}

		return new Response(response.body, {
			status: response.status,
			statusText: response.statusText,
			headers,
		});
	},
});
