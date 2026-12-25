import type { ReactNode } from 'react';

import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router';

import appCss from '~/styles/global.css?url';

export const Route = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: 'utf-8' },
			{ name: 'viewport', content: 'width=device-width, initial-scale=1' },
			{ title: 'Movies' },
		],
		links: [{ rel: 'stylesheet', href: appCss }],
	}),
	component: RootComponent,
	notFoundComponent: () => (
		<main>
			<h1>Page not found (404)</h1>
		</main>
	),
	errorComponent: () => (
		<main>
			<h1>Something went wrong</h1>
		</main>
	),
});

function RootComponent() {
	return (
		<RootDocument>
			<Outlet />
		</RootDocument>
	);
}

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
	return (
		<html lang="en">
			<head>
				<HeadContent />
			</head>
			<body>
				{children}
				<Scripts />
			</body>
		</html>
	);
}
