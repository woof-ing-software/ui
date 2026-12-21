import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import { cx } from '../styles/cva.js';

type Line = {
	readonly kind: 'added' | 'removed' | 'same';
	readonly text: string;
};

/** A run of unchanged lines is one `same` each; a change is the lines it removed and the lines it added. */
type Hunk = { readonly added: readonly string[]; readonly removed: readonly string[] } | { readonly same: string };

/** Above this many cells the comparison table is skipped and the changed span is shown as one replacement. */
const MAX_CELLS = 1_000_000;

function splitLines(text: string) {
	const normalized = text.replaceAll(/\r\n?/g, '\n').replace(/\n$/, '');
	return normalized === '' ? [] : normalized.split('\n');
}

/** Line diff by longest common subsequence, after trimming the lines both texts start and end with. */
function diffLines(before: string, after: string): Line[] {
	const oldLines = splitLines(before);
	const newLines = splitLines(after);

	let start = 0;
	while (start < oldLines.length && start < newLines.length && oldLines[start] === newLines[start]) {
		start++;
	}

	let oldEnd = oldLines.length;
	let newEnd = newLines.length;
	while (oldEnd > start && newEnd > start && oldLines[oldEnd - 1] === newLines[newEnd - 1]) {
		oldEnd--;
		newEnd--;
	}

	const lines: Line[] = oldLines.slice(0, start).map((text) => ({ kind: 'same', text }));
	const rows = oldEnd - start;
	const columns = newEnd - start;
	let row = 0;
	let column = 0;

	if (rows * columns <= MAX_CELLS) {
		// lengths[row * width + column] is the longest common subsequence of the old lines from `row` on and the new lines from `column` on
		const width = columns + 1;
		const lengths = new Uint32Array((rows + 1) * width);
		for (let oldIndex = rows - 1; oldIndex >= 0; oldIndex--) {
			for (let newIndex = columns - 1; newIndex >= 0; newIndex--) {
				lengths[oldIndex * width + newIndex] =
					oldLines[start + oldIndex] === newLines[start + newIndex]
						? lengths[(oldIndex + 1) * width + newIndex + 1]! + 1
						: Math.max(lengths[(oldIndex + 1) * width + newIndex]!, lengths[oldIndex * width + newIndex + 1]!);
			}
		}

		while (row < rows && column < columns) {
			if (oldLines[start + row] === newLines[start + column]) {
				lines.push({ kind: 'same', text: oldLines[start + row]! });
				row++;
				column++;
			} else if (lengths[(row + 1) * width + column]! >= lengths[row * width + column + 1]!) {
				lines.push({ kind: 'removed', text: oldLines[start + row++]! });
			} else {
				lines.push({ kind: 'added', text: newLines[start + column++]! });
			}
		}
	}

	for (; row < rows; row++) {
		lines.push({ kind: 'removed', text: oldLines[start + row]! });
	}

	for (; column < columns; column++) {
		lines.push({ kind: 'added', text: newLines[start + column]! });
	}

	for (const text of oldLines.slice(oldEnd)) {
		lines.push({ kind: 'same', text });
	}

	return lines;
}

function toHunks(lines: readonly Line[]): Hunk[] {
	const hunks: Hunk[] = [];
	let change: { added: string[]; removed: string[] } | null = null;
	for (const line of lines) {
		if (line.kind === 'same') {
			change = null;
			hunks.push({ same: line.text });
			continue;
		}

		if (!change) {
			change = { added: [], removed: [] };
			hunks.push(change);
		}

		change[line.kind].push(line.text);
	}

	return hunks;
}

function countLines(count: number) {
	return `${count} ${count === 1 ? 'line' : 'lines'}`;
}

const CELL = 'relative h-6 py-0.5 pr-3 pl-7 align-top whitespace-pre-wrap [overflow-wrap:anywhere]';
const HEADER =
	'bg-surface border-line text-muted sticky top-0 z-10 border-b px-3 py-2.5 text-left font-sans text-xs font-semibold';

function Cell({ kind, text }: { readonly kind: Line['kind'] | 'none'; readonly text?: string }) {
	if (kind === 'none') {
		return <td className="bg-text/4" />;
	}

	if (kind === 'same') {
		return <td className={CELL}>{text}</td>;
	}

	const isRemoved = kind === 'removed';
	const Mark = isRemoved ? 'del' : 'ins';
	return (
		<td className={cx(CELL, isRemoved ? 'bg-danger/14' : 'bg-success/14')}>
			{/* the sign and the strike-through carry the change without relying on colour */}
			<span aria-hidden className="absolute left-2.5 select-none">
				{isRemoved ? '−' : '+'}
			</span>
			<span className="sr-only select-none">{isRemoved ? 'Removed: ' : 'Added: '}</span>
			<Mark className={isRemoved ? 'decoration-danger/60 line-through' : 'no-underline'}>{text}</Mark>
		</td>
	);
}

export type DiffViewProps = {
	/** The newer text. */
	readonly after: string;
	/** Heading of the newer text: a label, or richer content such as a link to its source. */
	readonly afterLabel?: ReactNode;
	/** Names the comparison for assistive technology. */
	readonly 'aria-label'?: string;
	/** The older text. */
	readonly before: string;
	readonly beforeLabel?: ReactNode;
	/** Set a `max-h-*` here to make the view scroll. Its headings stay pinned. */
	readonly className?: string;
	/** `split`: old and new side by side, changes aligned. `stacked`: one column, removed lines above added ones. */
	readonly layout?: 'split' | 'stacked';
	/** Sentence read out before the comparison. */
	summary?(counts: { readonly added: number; readonly removed: number }): string;
};

/**
 * Line-by-line comparison of two texts. Takes the texts and does the diff itself.
 * Lines wrap, so it suits prose and Markdown source as well as code.
 *
 * `split` repeats every unchanged line in both columns, so `stacked` is the shorter
 * listen for screen-reader users.
 */
export function DiffView(props: DiffViewProps) {
	const { after, afterLabel = 'After', before, beforeLabel = 'Before', className, layout = 'split' } = props;
	const lines = useMemo(() => diffLines(before, after), [after, before]);
	const hunks = useMemo(() => toHunks(lines), [lines]);
	const counts = {
		added: lines.filter((line) => line.kind === 'added').length,
		removed: lines.filter((line) => line.kind === 'removed').length,
	};
	const summary =
		props.summary?.(counts) ?? `${countLines(counts.removed)} removed, ${countLines(counts.added)} added.`;
	const label = props['aria-label'] ?? 'Text comparison';

	// a region that scrolls has to be reachable by keyboard; one that does not should not be a tab stop
	const regionRef = useRef<HTMLElement>(null);
	const [isScrollable, setIsScrollable] = useState(false);
	useEffect(() => {
		const region = regionRef.current;
		if (!region) {
			return;
		}

		const measure = () =>
			setIsScrollable(region.scrollHeight > region.clientHeight || region.scrollWidth > region.clientWidth);
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(region);
		return () => observer.disconnect();
	}, [hunks, layout]);

	return (
		<section
			aria-label={label}
			className={cx(
				// the ring sits inside the border, so a clipping parent such as a dialog cannot cut it off
				'bg-surface border-line text-text focus-visible:outline-accent overflow-auto rounded-xl border outline-0 focus-visible:outline-2 focus-visible:-outline-offset-2',
				className,
			)}
			ref={regionRef}
			// eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
			tabIndex={isScrollable ? 0 : undefined}
		>
			<table className="w-full table-fixed border-separate border-spacing-0 font-mono text-[12.5px] leading-[1.55] [tab-size:2]">
				<caption className="sr-only">{summary}</caption>
				{layout === 'split' ? (
					<>
						<thead>
							<tr>
								<th className={HEADER} scope="col">
									{beforeLabel}
								</th>
								<th className={cx(HEADER, 'border-l')} scope="col">
									{afterLabel}
								</th>
							</tr>
						</thead>
						<tbody className="[&_td+td]:border-line [&_td+td]:border-l">
							{hunks.flatMap((hunk, index) => {
								if ('same' in hunk) {
									return (
										<tr key={index}>
											<Cell kind="same" text={hunk.same} />
											<Cell kind="same" text={hunk.same} />
										</tr>
									);
								}

								// pair removed with added lines row by row; the longer side runs on against blanks
								return Array.from({ length: Math.max(hunk.removed.length, hunk.added.length) }, (_, offset) => (
									<tr key={`${index}-${offset}`}>
										<Cell kind={offset < hunk.removed.length ? 'removed' : 'none'} text={hunk.removed[offset]} />
										<Cell kind={offset < hunk.added.length ? 'added' : 'none'} text={hunk.added[offset]} />
									</tr>
								));
							})}
						</tbody>
					</>
				) : (
					<>
						<thead>
							<tr>
								<th className={HEADER} scope="col">
									{/* the cell itself must stay a table cell, or it stops sticking */}
									<div className="flex flex-col gap-1.5">
										<span className="flex gap-2">
											<span aria-hidden className="font-mono">
												−
											</span>
											<span className="sr-only select-none">Removed lines: </span>
											<span className="min-w-0 flex-1">{beforeLabel}</span>
										</span>
										<span className="flex gap-2">
											<span aria-hidden className="font-mono">
												+
											</span>
											<span className="sr-only select-none">Added lines: </span>
											<span className="min-w-0 flex-1">{afterLabel}</span>
										</span>
									</div>
								</th>
							</tr>
						</thead>
						<tbody>
							{hunks.flatMap((hunk, index) => {
								if ('same' in hunk) {
									return (
										<tr key={index}>
											<Cell kind="same" text={hunk.same} />
										</tr>
									);
								}

								return [
									...hunk.removed.map((text, offset) => (
										<tr key={`${index}-removed-${offset}`}>
											<Cell kind="removed" text={text} />
										</tr>
									)),
									...hunk.added.map((text, offset) => (
										<tr key={`${index}-added-${offset}`}>
											<Cell kind="added" text={text} />
										</tr>
									)),
								];
							})}
						</tbody>
					</>
				)}
			</table>
		</section>
	);
}
