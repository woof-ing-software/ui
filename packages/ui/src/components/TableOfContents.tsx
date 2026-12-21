import { useId } from 'react';
import type { ReactNode } from 'react';

import { useScrollSpy } from '../hooks/useScrollSpy.js';
import { cva, cx } from '../styles/cva.js';

// a step darker than accent-ink, which is under 4.5:1 at these sizes on the light theme
const ACCENT_TEXT = '[color:color-mix(in_srgb,var(--accent)_calc(var(--ink-mix)*0.75),var(--text))]';
// same ring as styles/focus-ring.ts, written with CSS variants because these are native anchors
const FOCUS = 'outline-accent outline-0 outline-offset-2 focus-visible:outline-2 forced-colors:outline-[Highlight]';

const railLinkStyles = cva({
	base: [FOCUS, 'block border-l-2 py-1.5 pl-3 text-[12.5px] leading-[1.35] no-underline transition-colors'],
	variants: {
		isActive: {
			false: 'border-line text-muted hover:text-text',
			true: ['border-accent font-semibold', ACCENT_TEXT],
		},
	},
});

export type TableOfContentsItem = {
	/** `id` of the heading the entry jumps to. */
	readonly id: string;
	readonly label: ReactNode;
};

export type TableOfContentsProps = {
	/** Rail only: the entry to mark as current. Passing it turns the built-in scroll tracking off. */
	readonly activeId?: string | null;
	readonly className?: string;
	readonly items: readonly TableOfContentsItem[];
	/**
	 * Rail only: px from the top of the viewport at which a heading counts as reached. Keep it at or
	 * above the headings' scroll margin, so a jump to an anchor marks it. Default 96.
	 */
	readonly scrollOffset?: number;
	/** Visible heading, which also names the navigation landmark. */
	readonly title?: ReactNode;
	/** `box`: a numbered list in a card, for the top of a page. `rail`: a side list that marks the section being read. */
	readonly variant?: 'box' | 'rail';
};

/**
 * Links to the sections of a page. Entries are plain `#id` anchors, so they work without
 * JavaScript and leave the jump to the browser. Renders nothing without items.
 */
export function TableOfContents({
	activeId: controlledActiveId,
	className,
	items,
	scrollOffset,
	title = 'On this page',
	variant = 'box',
}: TableOfContentsProps) {
	const titleId = useId();
	const isTracking = variant === 'rail' && controlledActiveId === undefined;
	const trackedId = useScrollSpy(
		items.map((item) => item.id),
		{ isDisabled: !isTracking, offset: scrollOffset },
	);
	const activeId = controlledActiveId === undefined ? trackedId : controlledActiveId;

	if (items.length === 0) {
		return null;
	}

	if (variant === 'rail') {
		return (
			<nav aria-labelledby={titleId} className={cx('font-sans', className)}>
				<p className="text-muted mb-3 text-[10.5px] font-extrabold tracking-[0.08em] uppercase" id={titleId}>
					{title}
				</p>
				<ol className="flex flex-col">
					{items.map((item) => (
						<li key={item.id}>
							<a
								aria-current={item.id === activeId ? 'location' : undefined}
								className={railLinkStyles({ isActive: item.id === activeId })}
								href={`#${item.id}`}
							>
								{item.label}
							</a>
						</li>
					))}
				</ol>
			</nav>
		);
	}

	return (
		<nav
			aria-labelledby={titleId}
			className={cx('bg-surface border-line rounded-[14px] border px-5 py-4 font-sans', className)}
		>
			<p className="text-muted mb-2.5 text-[11px] font-extrabold tracking-[0.07em] uppercase" id={titleId}>
				{title}
			</p>
			<ol className="text-muted flex list-decimal flex-col gap-1.5 pl-4.5 text-[13.5px]">
				{items.map((item) => (
					<li key={item.id}>
						<a
							className={cx(FOCUS, ACCENT_TEXT, 'hover:text-text rounded-xs no-underline transition-colors')}
							href={`#${item.id}`}
						>
							{item.label}
						</a>
					</li>
				))}
			</ol>
		</nav>
	);
}
