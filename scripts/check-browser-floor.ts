// Fails when a tsconfig's `lib` declares an ECMAScript built-in that a browser in `browserslist`
// (package.json) lacks. The DOM parts of `lib` have no versions and are not checked, and neither
// is what a dependency's types add: @types/node declares `Symbol.dispose`, which Safari has from 27.3.
// Usage: node scripts/check-browser-floor.ts <tsconfig>
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import process from 'node:process';

import browserslist from 'browserslist';
import { features } from 'web-features';

// The web-features ids each part of `lib` brings. A newer part has to be added here before use; every
// browser of the floor has ES2024 and older.
const PARTS: Record<string, string[]> = {
	es2025: ['float16array', 'intl-duration-format', 'iterator-methods', 'promise-try', 'regexp-escape', 'set-methods'],
	'es2026.array': ['array-fromasync'],
	'es2026.collection': ['getorinsert'],
	'es2026.error': ['is-error'],
	'es2026.iterator': ['iterator-concat'],
	'es2026.json': ['json-raw'],
	'es2026.math': ['math-sum-precise'],
	'es2026.typedarrays': ['uint8array-base64-hex'],
};

// browserslist knows only the newest phone release of Chrome and Firefox; their version numbers are the desktop ones
const BROWSERS = {
	chrome: ['chrome', 'chrome_android'],
	edge: ['edge'],
	firefox: ['firefox', 'firefox_android'],
	safari: ['safari'],
	ios_saf: ['safari_ios'],
} as const;

const resolved = browserslist();
const floor = Object.entries(BROWSERS).flatMap(([name, ids]) => {
	const versions = resolved
		.filter((entry) => entry.startsWith(`${name} `))
		.map((entry) => Number.parseFloat(entry.split(' ')[1]!));
	if (versions.length === 0) throw new Error(`browserslist resolves to no ${name} version: update caniuse-lite`);
	return ids.map((id) => ({ id, version: Math.min(...versions) }));
});

/** The browsers of the floor that lack a part, with the version that has it. */
function lacking(part: string) {
	return PARTS[part]!.flatMap((id) => {
		const feature = features[id];
		if (feature?.kind !== 'feature') throw new Error(`web-features has no feature "${id}"`);
		return floor
			.filter(({ id: browser, version }) => !(Number.parseFloat(feature.status.support[browser] ?? '') <= version))
			.map(({ id: browser }) => `${browser} ${feature.status.support[browser] ?? '(no full support yet)'}`);
	});
}

const tsconfig = process.argv[2]!;
const config = JSON.parse(
	execFileSync(join(import.meta.dirname, '../node_modules/.bin/tsc'), ['--showConfig', '-p', tsconfig], {
		encoding: 'utf8',
	}),
);
const lib = (config.compilerOptions.lib as string[])
	.map((part) => part.toLowerCase())
	.filter((part) => !/^(?:dom|es(?:5|6|201\d|202[0-4])(?:\.|$))/.test(part));

console.log(`Browser floor: ${floor.map(({ id, version }) => `${id} ${version}`).join(', ')}`);

for (const part of lib) {
	if (!(part in PARTS)) {
		console.error(`${tsconfig}: scripts/check-browser-floor.ts does not know "${part}"`);
		process.exitCode = 1;
	} else if (lacking(part).length > 0) {
		console.error(`${tsconfig}: "${part}" needs ${lacking(part).join(', ')}`);
		process.exitCode = 1;
	}
}

for (const part of Object.keys(PARTS)) {
	if (!lib.includes(part) && lacking(part).length === 0)
		console.log(`${tsconfig}: every browser of the floor now has "${part}"`);
}
