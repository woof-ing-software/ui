import type { StyleWithVars } from './style-props.js';

const TOKENS = [
	'--accent',
	'--ink-mix',
	'--accent-text-mix',
	'--focus-mix',
	'--accent-solid-base',
	'--bg',
	'--surface',
	'--surface-2',
	'--line',
	'--text',
	'--muted',
	'--danger',
	'--success',
] as const;

/**
 * Reads the theme and accent tokens in effect at an element, as inline custom properties.
 * Overlays portal to the end of the body and so miss a `data-accent`, `data-theme` or
 * `--accent` set on a container. Putting these on the overlay carries the scope across.
 */
export function readScopedTokens(element: Element): StyleWithVars {
	const computed = getComputedStyle(element);
	const tokens: Record<`--${string}`, string> = {};
	for (const token of TOKENS) {
		const value = computed.getPropertyValue(token).trim();
		if (value !== '') {
			tokens[token] = value;
		}
	}

	return tokens;
}
