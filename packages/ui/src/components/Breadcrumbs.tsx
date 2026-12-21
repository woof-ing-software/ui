import type { ReactNode } from 'react';
import {
	Breadcrumb as RACBreadcrumb,
	Breadcrumbs as RACBreadcrumbs,
	Link as RACLink,
	LinkContext,
} from 'react-aria-components';

import { cx } from '../styles/cva.js';
import { focusRing } from '../styles/focus-ring.js';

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
	readonly className?: string;
	/** Omit on the last crumb to mark it as the current page. */
	readonly href?: string;
	readonly rel?: string;
	readonly target?: string;
	/** `accent` picks the crumb out in the nearest scoped accent, e.g. a section with its own colour. */
	readonly tone?: 'accent' | 'muted';
};

export function Breadcrumb({ children, className, href, rel, target, tone = 'muted' }: BreadcrumbProps) {
	return (
		<RACBreadcrumb className="flex items-center gap-1.75">
			{({ isCurrent }) => {
				const link = (
					<RACLink
						className={(renderProps) =>
							cx(
								focusRing(renderProps),
								'rounded-xs no-underline transition-colors',
								// a step darker than accent-ink, which is under 4.5:1 at this size on the light theme
								tone === 'accent' &&
									'font-semibold [color:color-mix(in_srgb,var(--accent)_calc(var(--ink-mix)*0.75),var(--text))]',
								renderProps.isDisabled ? '' : 'hover:text-text cursor-pointer',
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
						{/* react-aria marks the last crumb current and disables it; one with an href stays a link */}
						{isCurrent && href ? <LinkContext.Provider value={null}>{link}</LinkContext.Provider> : link}
						{isCurrent ? null : <span aria-hidden>›</span>}
					</>
				);
			}}
		</RACBreadcrumb>
	);
}
