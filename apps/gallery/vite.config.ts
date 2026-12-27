import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import browserslistToEsbuild from 'browserslist-to-esbuild';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Builds one self-contained dist/index.html for the Claude Design project.
export default defineConfig({
	// the browser floor: `browserslist` in the root package.json
	build: { target: browserslistToEsbuild(undefined, { path: import.meta.dirname }) },
	plugins: [react(), tailwindcss(), viteSingleFile()],
});
