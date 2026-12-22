import { cva } from '../styles/cva.js';
import { focusRingFallback } from '../styles/focus-ring.js';

export const inputStyles = cva({
	base: [
		'bg-bg text-text border-line placeholder-muted/70 w-full rounded-lg border px-2.5 py-2 font-sans text-sm outline-0 transition-colors',
		'focus:border-accent/60 outline-accent focus-visible:outline-2 -outline-offset-1',
		focusRingFallback,
		'invalid:border-danger/60 disabled:cursor-not-allowed disabled:opacity-45',
	],
});
