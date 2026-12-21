import type { ReactNode } from 'react';
import { Link as RACLink } from 'react-aria-components';

import { cva, cx } from '../styles/cva.js';
import type { VariantProps } from '../styles/cva.js';
import { focusRing } from '../styles/focus-ring.js';
import type { StyleWithVars } from '../styles/style-props.js';

const cardStyles = cva({
	base: 'text-text block overflow-hidden rounded-2xl border font-sans',
	variants: {
		variant: {
			surface: 'bg-surface border-line',
			// accent-washed surface: scope --accent on the card (or an ancestor) to pick the colour
			tinted:
				'[border-color:color-mix(in_srgb,var(--accent)_26%,var(--line))] [background:color-mix(in_srgb,var(--accent)_11%,var(--surface))]',
			// the one card a page wants noticed first
			highlight:
				'bg-surface [border-color:color-mix(in_srgb,var(--accent)_38%,var(--line))] shadow-[0_0_90px_color-mix(in_srgb,var(--accent)_22%,transparent)]',
			// empty states and placeholders
			dashed: 'border-line text-muted border-dashed bg-transparent',
		},
		padding: {
			none: '',
			sm: 'p-4',
			md: 'p-5',
			lg: 'p-7',
		},
		isLink: {
			true: 'cursor-pointer no-underline transition-[border-color,box-shadow,translate]',
		},
	},
	compoundVariants: [
		{
			isLink: true,
			variant: ['surface', 'dashed'],
			className:
				'hover:-translate-y-px hover:[border-color:color-mix(in_srgb,var(--accent)_32%,var(--line))] motion-reduce:translate-y-0',
		},
		{
			isLink: true,
			variant: 'tinted',
			className:
				'hover:-translate-y-px hover:[border-color:color-mix(in_srgb,var(--accent)_50%,var(--line))] motion-reduce:translate-y-0',
		},
		{
			isLink: true,
			variant: 'highlight',
			className: 'hover:shadow-[0_0_120px_color-mix(in_srgb,var(--accent)_32%,transparent)]',
		},
	],
	defaultVariants: {
		variant: 'surface',
		padding: 'md',
	},
});

export type CardProps = Omit<VariantProps<typeof cardStyles>, 'isLink'> & {
	/** Names the card. A static card needs a landmark `as` (`article`, `aside`, `section`) for a name to be valid. */
	readonly 'aria-label'?: string;
	readonly 'aria-labelledby'?: string;
	/** Element of a static card. Ignored with `href`: a link card is always an `a`. */
	readonly as?: 'article' | 'aside' | 'div' | 'header' | 'li' | 'section';
	readonly children: ReactNode;
	readonly className?: string;
	/** Turns the whole card into one link. Keep other links and buttons out of its content. */
	readonly href?: string;
	readonly id?: string;
	readonly rel?: string;
	readonly style?: StyleWithVars;
	readonly target?: string;
};

/**
 * Bordered surface for a block of related content. Layout inside is up to the caller:
 * use `padding="none"` when media should run edge to edge.
 *
 * A link card reads out all of its content as the link name. Point `aria-labelledby` at
 * its title to shorten that.
 */
export function Card({ as: Element = 'div', children, className, padding, rel, target, variant, ...props }: CardProps) {
	if (props.href !== undefined) {
		return (
			<RACLink
				{...props}
				className={(renderProps) =>
					cardStyles({ isLink: true, padding, variant, className: cx(focusRing(renderProps), className) })
				}
				rel={rel}
				target={target}
			>
				{children}
			</RACLink>
		);
	}

	return (
		<Element {...props} className={cardStyles({ padding, variant, className })}>
			{children}
		</Element>
	);
}
