// vite-plugin-dts, and unplugin-dts inside it, write dist/index.d.ts through the compiler API of
// TypeScript 6 and older (`createProgram`), which 7 replaced with a different one. These two
// packages get the last 6.x as their own dependency; everything else in the workspace uses 7.
//
// Remove this file, and `compilerFolder` in packages/ui/vite.lib.config.ts, once vite-plugin-dts
// supports TypeScript 7's API.
const dtsCompiler = '6.0.3';

function readPackage(pkg) {
	if (pkg.name === 'vite-plugin-dts' || pkg.name === 'unplugin-dts') {
		delete pkg.peerDependencies?.typescript;
		pkg.dependencies = { ...pkg.dependencies, typescript: dtsCompiler };
	}

	return pkg;
}

module.exports = { dtsCompiler, hooks: { readPackage } };
