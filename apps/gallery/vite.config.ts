import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import browserslistToEsbuild from 'browserslist-to-esbuild';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Builds one self-contained dist/index.html for the Claude Design project.
// The browser floor: `browserslist` in the root package.json.
const browserFloor = browserslistToEsbuild(undefined, { path: import.meta.dirname });

export default defineConfig({
	build: {
		// `es2025` lowers `using`, a syntax error in Safari before 27.3 that Vite otherwise ships. It still
		// throws there, for want of `Symbol.dispose`, but no longer takes the whole file down.
		target: ['es2025', ...browserFloor],
		cssTarget: browserFloor,
	},
	plugins: [react(), tailwindcss(), viteSingleFile()],
});
