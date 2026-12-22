import { cva } from './cva.js';

/**
 * react-aria reports keyboard focus through `data-focus-visible`, which only exists once its JavaScript
 * runs. Before a page hydrates, or when it never does, this class draws the ring from the browser's own
 * `:focus-visible`. After hydration react-aria marks a focused element `data-focused` and the class
 * steps aside, so nothing changes for a running app. Pair it with an unconditional outline colour.
 */
export const focusRingFallback = '[&:focus-visible:not([data-focused])]:outline-2';

export const focusRing = cva({
	base: ['outline-accent outline-offset-2 forced-colors:outline-[Highlight]', focusRingFallback],
	variants: {
		isFocusVisible: {
			false: 'outline-0',
			true: 'outline-2',
		},
	},
	defaultVariants: {
		isFocusVisible: false,
	},
});
