import { ArrowLeft, ArrowRight, LoaderCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button as RACButton, Link as RACLink } from 'react-aria-components';

import { cva, cx } from '../styles/cva.js';
import { focusRing } from '../styles/focus-ring.js';

const controlStyles = cva({
	base: 'inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border font-sans text-[13px] font-semibold whitespace-nowrap no-underline transition-colors disabled:cursor-default',
	variants: {
		kind: {
			// previous, next and load-more
			step: 'border-line text-text disabled:text-muted px-4.5 hover:[border-color:color-mix(in_srgb,var(--accent)_40%,var(--line))] disabled:opacity-50',
			page: 'text-muted hover:text-text min-w-9 border-transparent px-2 tabular-nums hover:[border-color:color-mix(in_srgb,var(--accent)_40%,var(--line))]',
			// ink is a step darker than accent-ink, which is under 4.5:1 on the tint in the light theme
			current:
				'bg-accent/14 min-w-9 px-2 tabular-nums forced-colors:border-[Highlight] [border-color:color-mix(in_srgb,var(--accent)_55%,var(--line))] [color:color-mix(in_srgb,var(--accent)_calc(var(--ink-mix)*0.75),var(--text))]',
		},
	},
});

type ControlProps = {
	readonly 'aria-current'?: 'page';
	readonly 'aria-label'?: string;
	readonly children: ReactNode;
	/** Set, even to `undefined`, to render a link rather than a button. */
	readonly href?: string | undefined;
	readonly isDisabled?: boolean;
	readonly isLink: boolean;
	readonly kind: 'current' | 'page' | 'step';
	onPress?(): void;
};

function Control(props: ControlProps) {
	const { children, href, isDisabled, isLink, kind } = props;
	if (isLink) {
		return (
			<RACLink
				aria-current={props['aria-current']}
				aria-label={props['aria-label']}
				className={(renderProps) => cx(focusRing(renderProps), controlStyles({ kind }))}
				href={href}
				isDisabled={isDisabled}
				onPress={() => props.onPress?.()}
			>
				{children}
			</RACLink>
		);
	}

	return (
		<RACButton
			aria-current={props['aria-current']}
			aria-label={props['aria-label']}
			className={(renderProps) => cx(focusRing(renderProps), controlStyles({ kind }))}
			isDisabled={isDisabled}
			onPress={() => props.onPress?.()}
		>
			{children}
		</RACButton>
	);
}

/** Page numbers to show, with `null` where a run of pages is skipped. */
function pageSlots(page: number, pageCount: number, siblingCount: number): (number | null)[] {
	const from = Math.max(2, page - siblingCount);
	const to = Math.min(pageCount - 1, page + siblingCount);
	const slots: (number | null)[] = [1];

	// a gap of one page shows that page; an ellipsis would take the same room
	if (from === 3) {
		slots.push(2);
	} else if (from > 3) {
		slots.push(null);
	}

	for (let current = from; current <= to; current++) {
		slots.push(current);
	}

	if (to === pageCount - 2) {
		slots.push(pageCount - 1);
	} else if (to < pageCount - 2) {
		slots.push(null);
	}

	if (pageCount > 1) {
		slots.push(pageCount);
	}

	return slots;
}

type PagedProps = {
	/** Name of the navigation landmark. */
	readonly 'aria-label'?: string;
	readonly className?: string;
	/** Returns the URL of a page. With it the controls are links, so paging works without JavaScript. */
	getHref?(page: number): string;
	readonly nextLabel?: ReactNode;
	/** Called with the target page. Without `getHref` the controls are buttons. */
	onPageChange?(page: number): void;
	/** Current page, starting at 1. */
	readonly page: number;
	readonly pageCount: number;
	/** Accessible name of a page number. */
	pageLabel?(page: number): string;
	readonly previousLabel?: ReactNode;
	/** Pages shown on each side of the current one. */
	readonly siblingCount?: number;
	/** `simple` drops the page numbers and keeps previous and next. */
	readonly variant?: 'numbered' | 'simple';
};

type LoadMoreProps = {
	/** Button label. */
	readonly children?: ReactNode;
	readonly className?: string;
	/** `false` hides the button once everything is shown. The summary stays. */
	readonly hasMore?: boolean;
	readonly isLoading?: boolean;
	onLoadMore(): void;
	/** Progress line above the button, e.g. "Showing 9 of 23". Announced politely when it changes. */
	readonly summary?: ReactNode;
	readonly variant: 'load-more';
};

export type PaginationProps = LoadMoreProps | PagedProps;

function LoadMore(props: LoadMoreProps) {
	const { children = 'Load more', className, hasMore = true, isLoading = false, summary } = props;
	return (
		<div className={cx('flex flex-col items-center gap-3 font-sans', className)}>
			{summary ? (
				<p aria-live="polite" className="text-muted text-xs">
					{summary}
				</p>
			) : null}
			{hasMore ? (
				<RACButton
					className={(renderProps) =>
						cx(focusRing(renderProps), controlStyles({ kind: 'step' }), 'pending:cursor-progress h-10 px-5.5')
					}
					isPending={isLoading}
					onPress={() => props.onLoadMore()}
				>
					{isLoading ? <LoaderCircle aria-hidden className="size-3.5 animate-spin motion-reduce:animate-none" /> : null}
					{children}
				</RACButton>
			) : null}
		</div>
	);
}

function Paged(props: PagedProps) {
	const {
		className,
		nextLabel = 'Next',
		page,
		pageCount,
		previousLabel = 'Previous',
		siblingCount = 1,
		variant = 'numbered',
	} = props;
	if (pageCount <= 1) {
		return null;
	}

	const isLink = props.getHref !== undefined;
	const control = (target: number) => ({
		href: target >= 1 && target <= pageCount ? props.getHref?.(target) : undefined,
		isLink,
		onPress: () => props.onPageChange?.(target),
	});

	return (
		<nav aria-label={props['aria-label'] ?? 'Pagination'} className={className}>
			<ul className="flex flex-wrap items-center justify-center gap-1.5">
				<li className={variant === 'simple' ? 'mr-1' : 'mr-1.5'}>
					<Control {...control(page - 1)} isDisabled={page <= 1} kind="step">
						<ArrowLeft aria-hidden className="size-3.5" />
						{previousLabel}
					</Control>
				</li>
				{variant === 'numbered'
					? pageSlots(page, pageCount, siblingCount).map((slot, index) =>
							slot === null ? (
								<li aria-hidden className="text-muted w-6 text-center text-[13px]" key={`gap-${index}`}>
									…
								</li>
							) : (
								<li key={slot}>
									<Control
										{...control(slot)}
										aria-current={slot === page ? 'page' : undefined}
										aria-label={props.pageLabel?.(slot) ?? `Page ${slot}`}
										kind={slot === page ? 'current' : 'page'}
									>
										{slot}
									</Control>
								</li>
							),
						)
					: null}
				<li className={variant === 'simple' ? 'ml-1' : 'ml-1.5'}>
					<Control {...control(page + 1)} isDisabled={page >= pageCount} kind="step">
						{nextLabel}
						<ArrowRight aria-hidden className="size-3.5" />
					</Control>
				</li>
			</ul>
		</nav>
	);
}

/**
 * Moves through a long list. Paged by default: previous, page numbers, next
 * (`variant="simple"` for previous and next alone). `variant="load-more"` is a single
 * button that asks for the next batch.
 *
 * Renders nothing when there is one page or fewer.
 */
export function Pagination(props: PaginationProps) {
	return props.variant === 'load-more' ? <LoadMore {...props} /> : <Paged {...props} />;
}
