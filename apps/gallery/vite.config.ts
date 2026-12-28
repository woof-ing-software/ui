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
		// `es2025` lowers `using`, which Vite otherwise leaves as it is although Safari has it only from 27.3
		target: ['es2025', ...browserFloor],
		cssTarget: browserFloor,
	},
	plugins: [react(), tailwindcss(), viteSingleFile()],
});
