import type { ComponentProps } from 'react';

import { cx } from '../styles/cva.js';

// Element rules sit inside :where(), so they carry no specificity: any class on an element
// rendered inside Prose (an embedded component, a one-off override) wins without `!`.
const proseStyles = [
	'font-sans text-[15.5px] leading-[1.72] [overflow-wrap:anywhere] [color:color-mix(in_srgb,var(--text)_88%,var(--muted))]',
	'[&>:first-child]:mt-0 [&>:last-child]:mb-0',

	'[:where(&_p)]:mb-4.5',
	'[:where(&_:is(h1,h2,h3,h4,h5,h6))]:text-text [:where(&_:is(h1,h2,h3,h4,h5,h6))]:font-bold [:where(&_:is(h1,h2,h3,h4,h5,h6))]:scroll-mt-20',
	'[:where(&_:is(h1,h2))]:mt-8.5 [:where(&_:is(h1,h2))]:mb-3 [:where(&_:is(h1,h2))]:text-2xl [:where(&_:is(h1,h2))]:leading-tight [:where(&_:is(h1,h2))]:tracking-[-0.01em]',
	'[:where(&_h3)]:mt-7 [:where(&_h3)]:mb-2.5 [:where(&_h3)]:text-[19px] [:where(&_h3)]:leading-snug',
	'[:where(&_:is(h4,h5,h6))]:mt-6 [:where(&_:is(h4,h5,h6))]:mb-2 [:where(&_:is(h4,h5,h6))]:text-base',
	'[:where(&_strong)]:text-text [:where(&_strong)]:font-bold',

	// underlined: links inside running text may not rely on colour alone. Darker than accent-ink,
	// which falls short of 4.5:1 at body size on the light theme.
	'[:where(&_a)]:[color:color-mix(in_srgb,var(--accent)_calc(var(--ink-mix)*0.8),var(--text))] [:where(&_a)]:decoration-accent/50 [:where(&_a)]:rounded-xs [:where(&_a)]:underline [:where(&_a)]:underline-offset-2',
	'[:where(&_a:hover)]:text-text [:where(&_a:focus-visible)]:outline-accent [:where(&_a:focus-visible)]:outline-2 [:where(&_a:focus-visible)]:outline-offset-2',

	'[:where(&_:is(ul,ol))]:mb-4.5 [:where(&_:is(ul,ol))]:pl-5.5 [:where(&_ul)]:list-disc [:where(&_ol)]:list-decimal',
	'[:where(&_li+li)]:mt-1.75 [:where(&_li>:is(ul,ol))]:mt-1.75 [:where(&_li)>:is(ul,ol)]:mb-0 [:where(&_li)::marker]:text-muted',
	// loose Markdown lists wrap each item in a paragraph
	'[:where(&_li)>p]:mb-1.75 [:where(&_li)>:last-child]:mb-0',

	'[:where(&_blockquote)]:border-accent/60 [:where(&_blockquote)]:bg-accent/6 [:where(&_blockquote)]:text-muted [:where(&_blockquote)]:mb-4.5 [:where(&_blockquote)]:rounded-r-xl [:where(&_blockquote)]:border-l-[3px] [:where(&_blockquote)]:px-5 [:where(&_blockquote)]:py-3.5 [:where(&_blockquote)]:italic',
	'[:where(&_blockquote)>:last-child]:mb-0',

	'[:where(&_:not(pre)>code)]:bg-text/8 [:where(&_:not(pre)>code)]:rounded-md [:where(&_:not(pre)>code)]:px-1.5 [:where(&_:not(pre)>code)]:py-0.5 [:where(&_:not(pre)>code)]:font-mono [:where(&_:not(pre)>code)]:text-[0.875em]',
	'[:where(&_pre)]:bg-surface [:where(&_pre)]:border-line [:where(&_pre)]:text-text [:where(&_pre)]:mb-4.5 [:where(&_pre)]:overflow-x-auto [:where(&_pre)]:rounded-xl [:where(&_pre)]:border [:where(&_pre)]:p-4 [:where(&_pre)]:font-mono [:where(&_pre)]:text-[13px] [:where(&_pre)]:leading-[1.6] [:where(&_pre)]:[overflow-wrap:normal] [:where(&_pre)]:tab-4',

	'[:where(&_table)]:mb-5 [:where(&_table)]:w-full [:where(&_table)]:border-collapse [:where(&_table)]:text-[13.5px] [:where(&_table)]:[overflow-wrap:normal]',
	'[:where(&_:is(th,td))]:border-line [:where(&_:is(th,td))]:border-b [:where(&_:is(th,td))]:px-3 [:where(&_:is(th,td))]:py-2.25',
	// Markdown column alignment arrives as an `align` attribute, which any CSS rule would override
	'[:where(&_th)]:text-muted [:where(&_th)]:text-[11px] [:where(&_th)]:font-extrabold [:where(&_th)]:tracking-[0.05em] [:where(&_th)]:uppercase [:where(&_th:not([align]))]:text-left',
	'[:where(&_td)]:tabular-nums',

	'[:where(&_hr)]:border-line [:where(&_hr)]:my-8.5',
	'[:where(&_img)]:rounded-xl [:where(&_figure)]:my-6',
	'[:where(&_figcaption)]:text-muted [:where(&_figcaption)]:mt-2 [:where(&_figcaption)]:text-center [:where(&_figcaption)]:text-[12.5px]',
	'[:where(&_mark)]:bg-accent/35 [:where(&_mark)]:rounded-[3px] [:where(&_mark)]:px-0.5 [:where(&_mark)]:text-inherit',
].join(' ');

export type ProseProps = ComponentProps<'div'>;

/**
 * Typography for rendered long-form content (Markdown output): headings, lists, quotes,
 * code, tables, figures. Style comes from element selectors, so it works on HTML the
 * caller does not control, including `dangerouslySetInnerHTML`.
 *
 * A horizontally scrolling `pre` needs `tabindex="0"` from the renderer to be reachable
 * by keyboard. A table wider than the column needs a scrolling wrapper from the renderer
 * too. Margins on the first and last child are reset.
 */
export function Prose({ className, ...props }: ProseProps) {
	return <div {...props} className={cx(proseStyles, className)} />;
}
