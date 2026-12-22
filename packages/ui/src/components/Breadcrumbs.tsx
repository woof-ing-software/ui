import type { ReactNode } from 'react';
import {
	Breadcrumb as RACBreadcrumb,
	Breadcrumbs as RACBreadcrumbs,
	Link as RACLink,
	LinkContext,
} from 'react-aria-components';

import { cx } from '../styles/cva.js';
import { focusRing } from '../styles/focus-ring.js';
import type { StyleWithVars } from '../styles/style-props.js';

export type BreadcrumbsProps = {
	/** Name of the navigation landmark. */
	readonly 'aria-label'?: string;
	/** `Breadcrumb` elements, root first. */
	readonly children: ReactNode;
	readonly className?: string;
};

/**
 * Trail of links back up the hierarchy, in a `nav` landmark.
 *
 * A crumb with `href` is always a link, including the last one, so a trail may stop at
 * the parent of the page being viewed. A last crumb without `href` is the current page.
 */
export function Breadcrumbs({ 'aria-label': ariaLabel = 'Breadcrumbs', children, className }: BreadcrumbsProps) {
	return (
		<nav aria-label={ariaLabel} className={cx('text-muted font-sans text-[12.5px]', className)}>
			<RACBreadcrumbs
				className="flex flex-wrap items-center gap-x-1.75 gap-y-1"
				// the landmark carries the name; a second one on the list would be read twice
				render={({ 'aria-label': _label, ...props }) => <ol {...props} />}
			>
				{children}
			</RACBreadcrumbs>
		</nav>
	);
}

export type BreadcrumbProps = {
	readonly children: ReactNode;
	/** Applied to the link (or text), not the list item. */
	readonly className?: string;
	/** Omit on the last crumb to mark it as the current page. Anywhere else a crumb without `href` is plain text. */
	readonly href?: string;
	readonly rel?: string;
	/** Applied to the list item. Scope a `--accent` here to give one crumb its own colour. */
	readonly style?: StyleWithVars;
	readonly target?: string;
	/** `accent` picks the crumb out in the nearest scoped accent, e.g. a section with its own colour. */
	readonly variant?: 'accent' | 'muted';
};

export function Breadcrumb({ children, className, href, rel, style, target, variant = 'muted' }: BreadcrumbProps) {
	// a step darker than accent-ink, which is under 4.5:1 at this size on the light theme
	const tone =
		variant === 'accent' &&
		'font-semibold [color:color-mix(in_srgb,var(--accent)_calc(var(--ink-mix)*0.75),var(--text))]';

	return (
		<RACBreadcrumb className="flex items-center gap-1.75" style={style}>
			{({ isCurrent }) => {
				if (!href && !isCurrent) {
					return (
						<>
							<span className={cx(tone, className)}>{children}</span>
							<span aria-hidden>›</span>
						</>
					);
				}

				const link = (
					<RACLink
						className={(renderProps) =>
							cx(
								focusRing(renderProps),
								'rounded-xs no-underline transition-colors',
								renderProps.isDisabled ? '' : 'hover:text-text cursor-pointer',
								tone,
								className,
							)
						}
						href={href}
						rel={rel}
						target={target}
					>
						{children}
					</RACLink>
				);

				return (
					<>
						{/* react-aria marks the last crumb current and disables it; one with an href stays a link.
						    The list item keeps react-aria's data-current either way, so style from `href`, not from it. */}
						{isCurrent && href ? <LinkContext.Provider value={null}>{link}</LinkContext.Provider> : link}
						{isCurrent ? null : <span aria-hidden>›</span>}
					</>
				);
			}}
		</RACBreadcrumb>
	);
}
