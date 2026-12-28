import { createRequire } from 'node:module';
import { dirname } from 'node:path';

import browserslistToEsbuild from 'browserslist-to-esbuild';
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';

import { dtsCompiler } from '../../.pnpmfile.cjs';

// The declaration bundler looks for a compiler in the workspace, which is TypeScript 7 and lacks
// the API it needs. Point it at the 6.x copy that .pnpmfile.cjs gives the plugin.
const fromPlugin = createRequire(createRequire(import.meta.url).resolve('vite-plugin-dts'));
const fromGenerator = createRequire(fromPlugin.resolve('unplugin-dts'));
const compilerFolder = dirname(fromPlugin.resolve('typescript/package.json'));

for (const from of [fromPlugin, fromGenerator]) {
	const { version } = from('typescript/package.json') as { version: string };
	if (version !== dtsCompiler) {
		throw new Error(`.pnpmfile.cjs pins TypeScript ${dtsCompiler} for vite-plugin-dts, but ${version} is installed`);
	}
}

// The browser floor: `browserslist` in the root package.json.
const browserFloor = browserslistToEsbuild(undefined, { path: import.meta.dirname });

export default defineConfig({
	plugins: [
		dts({
			include: ['src'],
			exclude: ['src/**/*.stories.tsx'],
			bundleTypes: { invokeOptions: { typescriptCompilerFolder: compilerFolder } },
		}),
	],
	build: {
		// `es2025` lowers `using`, a syntax error in Safari before 27.3 that Vite otherwise ships. It still
		// throws there, for want of `Symbol.dispose`, but no longer takes the whole file down.
		target: ['es2025', ...browserFloor],
		cssTarget: browserFloor,
		lib: {
			entry: 'src/index.ts',
			formats: ['es'],
			fileName: 'index',
		},
		rolldownOptions: {
			// One output file per source module, so a consumer's bundler can drop the components it does
			// not import and split the rest across its own chunks. `sideEffects` in package.json makes
			// that safe: only the CSS files have side effects.
			output: {
				preserveModules: true,
				preserveModulesRoot: 'src',
				entryFileNames: '[name].js',
			},
			external: [
				'react',
				'react-dom',
				'react/jsx-runtime',
				'react-aria-components',
				'cva',
				'tailwind-merge',
				'lucide-react',
			],
		},
	},
});
