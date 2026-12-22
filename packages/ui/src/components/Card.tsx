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
		// a static card that holds a `CardLink` gets the hover and focus treatment of a link card
		hasCover: {
			true: 'has-[[data-card-link]]:relative has-[[data-card-link]]:cursor-pointer has-[[data-card-link]]:transition-[border-color,box-shadow,translate] has-[[data-card-link][data-focus-visible]]:outline-accent has-[[data-card-link][data-focus-visible]]:outline-2 has-[[data-card-link][data-focus-visible]]:outline-offset-2',
		},
	},
	compoundVariants: [
		{
			hasCover: true,
			variant: ['surface', 'dashed'],
			className:
				'has-[[data-card-link]]:hover:-translate-y-px has-[[data-card-link]]:hover:[border-color:color-mix(in_srgb,var(--accent)_32%,var(--line))] motion-reduce:has-[[data-card-link]]:hover:translate-y-0',
		},
		{
			hasCover: true,
			variant: 'tinted',
			className:
				'has-[[data-card-link]]:hover:-translate-y-px has-[[data-card-link]]:hover:[border-color:color-mix(in_srgb,var(--accent)_50%,var(--line))] motion-reduce:has-[[data-card-link]]:hover:translate-y-0',
		},
		{
			hasCover: true,
			variant: 'highlight',
			className: 'has-[[data-card-link]]:hover:shadow-[0_0_120px_color-mix(in_srgb,var(--accent)_32%,transparent)]',
		},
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

export type CardProps = Omit<VariantProps<typeof cardStyles>, 'hasCover' | 'isLink'> & {
	/**
	 * Names a static card, which needs a landmark `as` (`article`, `aside`, `section`) for a name to be
	 * valid. Do not use these to shorten a link card's name: a name that drops visible text fails
	 * WCAG 2.5.3. Use `CardLink` for that.
	 */
	readonly 'aria-label'?: string;
	readonly 'aria-labelledby'?: string;
	/** Element of a static card. Ignored with `href`: a link card is always an `a`. */
	readonly as?: 'article' | 'aside' | 'div' | 'header' | 'li' | 'section';
	readonly children: ReactNode;
	readonly className?: string;
	/**
	 * Turns the whole card into one link, whose name is then all of the card's text. Fine for a
	 * short card. For a card with more than a title, leave this out and put a `CardLink` in the title.
	 */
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
 * Two ways to make a card a link. `href` wraps everything in one link, so assistive
 * technology reads the whole card as the link's name. A `CardLink` inside a static card
 * keeps the name to the title while a click anywhere on the card still follows it.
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
		<Element {...props} className={cardStyles({ hasCover: true, padding, variant, className })}>
			{children}
		</Element>
	);
}

export type CardLinkProps = {
	readonly children: ReactNode;
	readonly className?: string;
	readonly href: string;
	readonly rel?: string;
	readonly target?: string;
	/** Tooltip for a hover anywhere on the card. */
	readonly title?: string;
};

/**
 * The link of a static `Card`, placed in its title. A pseudo-element stretches its hit area
 * over the whole card, so the card behaves as one link but is named by this text alone.
 *
 * The cost: text under the link cannot be selected, and anything else in the card that
 * should take a click needs `relative z-10` to sit above it.
 */
export function CardLink({ children, className, ...props }: CardLinkProps) {
	return (
		<RACLink
			{...props}
			// the focus ring is drawn on the card, which watches for data-focus-visible on this link
			className={cx('text-inherit no-underline outline-0 after:absolute after:inset-0', className)}
			data-card-link=""
		>
			{children}
		</RACLink>
	);
}
