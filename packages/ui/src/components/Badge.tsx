import type { ReactNode } from 'react';

import { cva } from '../styles/cva.js';
import type { VariantProps } from '../styles/cva.js';

// Closer to --text than accent-ink, which is under 4.5:1 at 10px on these tints: on light for most
// accents, on dark and black for the moderation accent.
const ACCENT_TEXT = 'text-[color-mix(in_srgb,var(--accent)_calc(var(--ink-mix)*0.7),var(--text))]';

const badgeStyles = cva({
	base: 'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-extrabold tracking-wider whitespace-nowrap uppercase',
	variants: {
		variant: {
			neutral: 'border-line text-muted bg-bg border',
			accent: `bg-accent/16 ${ACCENT_TEXT}`,
			// solid backdrop (accent mixed into surface) so nothing shows through when it overlaps edges
			'accent-outline': `border-accent/40 border [background:color-mix(in_srgb,var(--accent)_18%,var(--surface))] ${ACCENT_TEXT}`,
			'accent-solid': 'text-on-accent [background:color-mix(in_srgb,var(--accent)_80%,var(--text))]',
			warning: 'bg-warning text-on-warning',
			staff: 'text-[#a99ce6] [background:rgba(110,95,176,0.22)]',
			dashed: 'border-line text-muted border border-dashed',
		},
	},
	defaultVariants: {
		variant: 'neutral',
	},
});

export type BadgeProps = VariantProps<typeof badgeStyles> & {
	readonly children: ReactNode;
	readonly className?: string;
};

export function Badge({ children, className, variant }: BadgeProps) {
	return <span className={badgeStyles({ variant, className })}>{children}</span>;
}
