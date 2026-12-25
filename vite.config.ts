import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import { nitro } from 'nitro/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	// The API runs on 3000 during development.
	server: { port: 5173 },
	resolve: { tsconfigPaths: true },
	// The React plugin must come after Start's plugin.
	plugins: [tanstackStart(), nitro(), viteReact()],
});
