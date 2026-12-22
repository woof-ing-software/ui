import { createContext, useContext } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import { Link as RACLink } from 'react-aria-components';

import { cva, cx } from '../styles/cva.js';
import type { VariantProps } from '../styles/cva.js';
import { focusRing } from '../styles/focus-ring.js';
import type { StyleWithVars } from '../styles/style-props.js';

const HOVER_BORDER =
	'hover:-translate-y-px hover:[border-color:color-mix(in_srgb,var(--accent)_32%,var(--line))] motion-reduce:hover:translate-y-0';
const HOVER_BORDER_TINTED =
	'hover:-translate-y-px hover:[border-color:color-mix(in_srgb,var(--accent)_50%,var(--line))] motion-reduce:hover:translate-y-0';
const HOVER_GLOW = 'hover:shadow-[0_0_120px_color-mix(in_srgb,var(--accent)_32%,transparent)]';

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
		hasCardLink: {
			// the second has-[] is the no-JavaScript fallback: see focusRingFallback
			true: 'outline-accent relative cursor-pointer outline-offset-2 transition-[border-color,box-shadow,translate] forced-colors:outline-[Highlight] has-[[data-card-link][data-focus-visible]]:outline-2 has-[[data-card-link]:focus-visible:not([data-focused])]:outline-2',
		},
	},
	compoundVariants: [
		// isLink styles a react-aria Link (hover is data-hovered); hasCardLink styles a plain element (:hover)
		{ isLink: true, variant: ['surface', 'dashed'], className: HOVER_BORDER },
		{ hasCardLink: true, variant: ['surface', 'dashed'], className: HOVER_BORDER },
		{ isLink: true, variant: 'tinted', className: HOVER_BORDER_TINTED },
		{ hasCardLink: true, variant: 'tinted', className: HOVER_BORDER_TINTED },
		{ isLink: true, variant: 'highlight', className: HOVER_GLOW },
		{ hasCardLink: true, variant: 'highlight', className: HOVER_GLOW },
	],
	defaultVariants: {
		variant: 'surface',
		padding: 'md',
	},
});

/** Whether the nearest card is set up for a `CardLink`. Outside one, the link must not stretch. */
const CardLinkContext = createContext(false);

export type CardProps = Omit<VariantProps<typeof cardStyles>, 'isLink'> & {
	/**
	 * Names a static card, which needs an `as` that accepts a name (`article`, `aside`, `section`).
	 * Do not use these to shorten a link card's name: a name that drops visible text fails
	 * WCAG 2.5.3. Use `CardLink` for that.
	 */
	readonly 'aria-label'?: string;
	readonly 'aria-labelledby'?: string;
	/** Element of a static card. Ignored with `href`: a link card is always an `a`. */
	readonly as?: 'article' | 'aside' | 'div' | 'header' | 'li' | 'section';
	readonly children: ReactNode;
	readonly className?: string;
	/**
	 * Set on a static card that holds a `CardLink`: the card becomes the link's hit area and takes a
	 * link card's hover and focus styles.
	 */
	readonly hasCardLink?: boolean;
	/**
	 * Turns the whole card into one link, whose name is then all of the card's text. Fine for a
	 * short card. For a card with more than a title, use `hasCardLink` and a `CardLink` in the title.
	 * Keep other links and buttons out of a link card's content.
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
 * technology reads the whole card as the link's name. `hasCardLink` with a `CardLink`
 * in the title keeps the name to the title while a click anywhere still follows it.
 */
export function Card({
	as: Element = 'div',
	children,
	className,
	hasCardLink = false,
	padding,
	rel,
	target,
	variant,
	...props
}: CardProps) {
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
				<CardLinkContext.Provider value={false}>{children}</CardLinkContext.Provider>
			</RACLink>
		);
	}

	return (
		<Element {...props} className={cardStyles({ hasCardLink, padding, variant, className })}>
			<CardLinkContext.Provider value={hasCardLink}>{children}</CardLinkContext.Provider>
		</Element>
	);
}

export type CardLinkProps = {
	/** Ties further text to the link, e.g. the id of an excerpt. */
	readonly 'aria-describedby'?: string;
	readonly children: ReactNode;
	readonly className?: string;
	readonly href: string;
	readonly rel?: string;
	readonly target?: string;
	/** Tooltip for a hover anywhere on the card. */
	readonly title?: string;
};

/**
 * The link of a `Card` with `hasCardLink`, placed in its title. A pseudo-element stretches
 * its hit area over the whole card, so the card behaves as one link but is named by this
 * text alone. In any other card it is an ordinary link.
 *
 * The cost: text under the link cannot be selected, and anything else in the card that
 * should take a click needs `relative z-10` to sit above it.
 */
export function CardLink({ children, className, title, ...props }: CardLinkProps) {
	const isStretched = useContext(CardLinkContext);
	return (
		<RACLink
			{...props}
			// the focus ring is drawn on the card, which watches for data-focus-visible on this link
			className={cx(
				'text-inherit no-underline',
				isStretched
					? 'outline-0 after:absolute after:inset-0'
					: 'outline-accent rounded-xs outline-0 focus-visible:outline-2 [&:focus-visible:not([data-focused])]:outline-2 outline-offset-2',
				className,
			)}
			data-card-link={isStretched ? '' : undefined}
			// react-aria's Link drops `title`, so it is put back on the element here
			render={(domProps) => <a {...(domProps as ComponentProps<'a'>)} title={title} />}
		>
			{children}
		</RACLink>
	);
}
