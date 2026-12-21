import { ArrowLeft, ArrowRight, LoaderCircle } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { Button as RACButton, Link as RACLink, ProgressBar as RACProgressBar } from 'react-aria-components';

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
	readonly 'data-step'?: 'next' | 'previous';
	readonly href?: string | undefined;
	readonly isDisabled?: boolean;
	/** Links when the caller supplies URLs, buttons otherwise. */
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
				data-step={props['data-step']}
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
			data-step={props['data-step']}
			isDisabled={isDisabled}
			onPress={() => props.onPress?.()}
		>
			{children}
		</RACButton>
	);
}

/**
 * Page numbers to show, with `null` where a run of pages is skipped. The slot count is
 * the same on every page, so previous and next do not move under the pointer.
 */
function pageSlots(page: number, pageCount: number, siblingCount: number): (number | null)[] {
	if (pageCount <= siblingCount * 2 + 5) {
		return Array.from({ length: pageCount }, (_, index) => index + 1);
	}

	const from = Math.max(Math.min(page - siblingCount, pageCount - siblingCount * 2 - 2), 3);
	const to = Math.min(Math.max(page + siblingCount, siblingCount * 2 + 3), pageCount - 2);
	const middle = Array.from({ length: to - from + 1 }, (_, index) => from + index);

	// a gap of one page shows that page; an ellipsis would take the same room
	return [1, from > 3 ? null : 2, ...middle, to < pageCount - 2 ? null : pageCount - 1, pageCount];
}

export type PaginationProps = {
	/** Name of the navigation landmark. */
	readonly 'aria-label'?: string;
	readonly className?: string;
	readonly nextLabel?: ReactNode;
	/** Current page, starting at 1. Out-of-range values are clamped. */
	readonly page: number;
	readonly pageCount: number;
	/** Accessible name of a page number. */
	pageLabel?(page: number): string;
	readonly previousLabel?: ReactNode;
	/** Pages shown on each side of the current one. */
	readonly siblingCount?: number;
	/** `simple` drops the page numbers and keeps previous and next. */
	readonly variant?: 'numbered' | 'simple';
} & (
	| {
			/** Returns the URL of a page. With it the controls are links, so paging works without JavaScript. */
			getHref(page: number): string;
			onPageChange?(page: number): void;
	  }
	| {
			readonly getHref?: undefined;
			/** Called with the target page. Without `getHref` the controls are buttons. */
			onPageChange(page: number): void;
	  }
);

/**
 * Moves through pages of a list: previous, page numbers, next (`variant="simple"` for
 * previous and next alone). Renders nothing when there is one page or fewer.
 * For lists that grow in place, see `LoadMore`.
 */
export function Pagination(props: PaginationProps) {
	const { className, nextLabel = 'Next', previousLabel = 'Previous', variant = 'numbered' } = props;
	const pageCount = Math.max(0, Math.floor(props.pageCount));
	const page = Math.min(Math.max(1, Math.floor(props.page)), Math.max(1, pageCount));
	const siblingCount = Math.max(0, Math.floor(props.siblingCount ?? 1));
	const isLink = props.getHref !== undefined;

	const navRef = useRef<HTMLElement>(null);
	const pressedStep = useRef<'next' | 'previous' | null>(null);

	// A step button that reaches the first or last page becomes disabled while focused, which
	// would drop focus to the document. Hand it to the current page, or to the other step.
	useEffect(() => {
		const pressed = pressedStep.current;
		pressedStep.current = null;
		const atEnd = (pressed === 'previous' && page <= 1) || (pressed === 'next' && page >= pageCount);
		if (!atEnd) {
			return;
		}

		const other = pressed === 'next' ? 'previous' : 'next';
		navRef.current
			?.querySelector<HTMLElement>(variant === 'numbered' ? '[aria-current="page"]' : `[data-step="${other}"]`)
			?.focus();
	}, [page, pageCount, variant]);

	if (pageCount <= 1) {
		return null;
	}

	const control = (target: number, step?: 'next' | 'previous') => ({
		href: target >= 1 && target <= pageCount ? props.getHref?.(target) : undefined,
		isLink,
		onPress: () => {
			pressedStep.current = step ?? null;
			props.onPageChange?.(target);
		},
	});

	return (
		<nav aria-label={props['aria-label'] ?? 'Pagination'} className={className} ref={navRef}>
			<ul className="flex flex-wrap items-center justify-center gap-1.5">
				<li className={variant === 'simple' ? 'mr-1' : 'mr-1.5'}>
					<Control {...control(page - 1, 'previous')} data-step="previous" isDisabled={page <= 1} kind="step">
						<ArrowLeft aria-hidden className="size-3.5" />
						{previousLabel}
					</Control>
				</li>
				{variant === 'numbered'
					? pageSlots(page, pageCount, siblingCount).map((slot, index) =>
							slot === null ? (
								<li aria-hidden className="text-muted w-9 text-center text-[13px]" key={`gap-${index}`}>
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
					<Control {...control(page + 1, 'next')} data-step="next" isDisabled={page >= pageCount} kind="step">
						{nextLabel}
						<ArrowRight aria-hidden className="size-3.5" />
					</Control>
				</li>
			</ul>
		</nav>
	);
}

export type LoadMoreProps = {
	/** Button label. */
	readonly children?: ReactNode;
	readonly className?: string;
	/** `false` hides the button once everything is shown. The summary stays. */
	readonly hasMore?: boolean;
	readonly isLoading?: boolean;
	/** What assistive technology hears while `isLoading` is set. */
	readonly loadingLabel?: string;
	onLoadMore(): void;
	/**
	 * Progress line above the button, e.g. "Showing 9 of 23". Announced politely when it
	 * changes, and given focus when the last batch removes the button. Without a summary,
	 * move focus yourself at that point.
	 */
	readonly summary?: ReactNode;
};

/** One button that asks for the next batch of a list that grows in place. */
export function LoadMore(props: LoadMoreProps) {
	const {
		children = 'Load more',
		className,
		hasMore = true,
		isLoading = false,
		loadingLabel = 'Loading',
		summary,
	} = props;
	const summaryRef = useRef<HTMLParagraphElement>(null);
	const wasPressed = useRef(false);

	// the button unmounts with focus on it when the last batch arrives
	useEffect(() => {
		if (!hasMore && wasPressed.current) {
			summaryRef.current?.focus();
		}
	}, [hasMore]);

	return (
		<div className={cx('flex flex-col items-center gap-3 font-sans', className)}>
			{/* always mounted: a live region added together with its first text is not announced */}
			<p
				aria-live="polite"
				className="text-muted focus-visible:outline-accent rounded-xs text-xs outline-0 outline-offset-4 empty:hidden focus-visible:outline-2"
				ref={summaryRef}
				tabIndex={-1}
			>
				{summary}
			</p>
			{hasMore ? (
				<RACButton
					className={(renderProps) =>
						cx(focusRing(renderProps), controlStyles({ kind: 'step' }), 'pending:cursor-progress h-10 px-5.5')
					}
					isPending={isLoading}
					onPress={() => {
						wasPressed.current = true;
						props.onLoadMore();
					}}
				>
					{isLoading ? (
						<RACProgressBar aria-label={loadingLabel} className="flex" isIndeterminate>
							<LoaderCircle aria-hidden className="size-3.5 animate-spin motion-reduce:animate-none" />
						</RACProgressBar>
					) : null}
					{children}
				</RACButton>
			) : null}
		</div>
	);
}
