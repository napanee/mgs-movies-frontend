const DEVELOPMENT_API_URL = 'http://localhost:3000';

export function getApiUrl(): string {
	const apiUrl = process.env.API_URL ?? (process.env.NODE_ENV === 'production' ? undefined : DEVELOPMENT_API_URL);

	if (!apiUrl) {
		throw new Error('API_URL must be set');
	}

	return apiUrl.replace(/\/+$/, '');
}
