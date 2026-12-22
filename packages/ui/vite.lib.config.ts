import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';

export default defineConfig({
	plugins: [
		dts({
			include: ['src'],
			exclude: ['src/**/*.stories.tsx'],
			bundleTypes: true,
		}),
	],
	build: {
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
