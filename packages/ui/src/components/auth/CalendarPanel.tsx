import { useEffect, useRef, useState } from 'react';

import { cx } from '../../styles/cva.js';
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, ChevronUpIcon } from '../icons/glyphs.js';

export type CalendarDate = { readonly day: number; readonly month: number; readonly year: number };

const MONTHS = [
	'January',
	'February',
	'March',
	'April',
	'May',
	'June',
	'July',
	'August',
	'September',
	'October',
	'November',
	'December',
];
const WEEKDAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];

export type WeekStart = 'monday' | 'sunday';

export type CalendarPanelProps = {
	readonly className?: string;
	readonly maxYear?: number;
	readonly minYear?: number;
	onChange(next: CalendarDate): void;
	/** Larger touch targets for the mobile bottom sheet. */
	readonly size?: 'md' | 'sm';
	readonly value: CalendarDate;
	readonly weekStartsOn?: WeekStart;
};

/** Date panel with day grid plus in-place month and year grid pickers (design 2c/2k/2l). */
export function CalendarPanel(props: CalendarPanelProps) {
	const { className, maxYear, minYear = 1_900, size = 'sm', value, weekStartsOn = 'sunday' } = props;
	const [view, setView] = useState<'days' | 'months' | 'years'>('days');
	const latestYear = maxYear ?? new Date().getFullYear();

	const first = new Date(value.year, value.month - 1, 1);
	const daysInMonth = new Date(value.year, value.month, 0).getDate();
	const weekOffset = weekStartsOn === 'monday' ? 1 : 0;
	const leading = (first.getDay() - weekOffset + 7) % 7;
	const weekdays = [...WEEKDAYS.slice(weekOffset), ...WEEKDAYS.slice(0, weekOffset)];

	function shiftMonth(delta: number) {
		const next = new Date(value.year, value.month - 1 + delta, 1);
		const day = Math.min(value.day, new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate());
		props.onChange({ year: next.getFullYear(), month: next.getMonth() + 1, day });
	}

	const headerToggle = (label: string, target: 'months' | 'years') => (
		<button
			className={cx(
				'text-text flex cursor-pointer items-center gap-1 rounded-full border-0 px-2.5 py-1 font-bold hover:bg-text/6',
				size === 'md' ? 'text-[14.5px]' : 'text-[12.5px]',
				view === target ? 'bg-text/7' : 'bg-transparent',
			)}
			onClick={() => setView(view === target ? 'days' : target)}
			type="button"
		>
			{label}
			{view === target ? (
				<ChevronUpIcon className="text-muted size-3" />
			) : (
				<ChevronDownIcon className="text-muted size-3" />
			)}
		</button>
	);

	const cell = size === 'md' ? 'size-11 text-[13.5px]' : 'size-7 text-[11.5px]';

	return (
		<div
			className={cx(
				'bg-surface-2 border-line rounded-[14px] border p-3 shadow-[0_18px_40px_rgba(0,0,0,0.4)]',
				className,
			)}
		>
			<div className="mb-2 flex items-center gap-1.5">
				{view === 'days' ? (
					<button
						aria-label="Previous month"
						className="text-muted hover:text-text grid size-6 cursor-pointer place-items-center rounded-full border-0 bg-transparent"
						onClick={() => shiftMonth(-1)}
						type="button"
					>
						<ChevronLeftIcon className="size-3.5" />
					</button>
				) : (
					<span className="size-6" />
				)}
				<span className="flex flex-1 items-center justify-center gap-1">
					{headerToggle(MONTHS[value.month - 1]!, 'months')}
					{headerToggle(String(value.year), 'years')}
				</span>
				{view === 'days' ? (
					<button
						aria-label="Next month"
						className="text-muted hover:text-text grid size-6 cursor-pointer place-items-center rounded-full border-0 bg-transparent"
						onClick={() => shiftMonth(1)}
						type="button"
					>
						<ChevronRightIcon className="size-3.5" />
					</button>
				) : (
					<span className="size-6" />
				)}
			</div>

			{view === 'days' ? (
				<>
					<div className="text-muted mb-1 grid grid-cols-7 justify-items-center gap-0.5 text-[9.5px] font-extrabold tracking-wide">
						{weekdays.map((weekday) => (
							<span key={weekday}>{weekday}</span>
						))}
					</div>
					<div className="grid grid-cols-7 justify-items-center gap-0.5">
						{Array.from({ length: leading }, (_, index) => (
							<span className={cell} key={`pad-${index}`} />
						))}
						{Array.from({ length: daysInMonth }, (_, index) => {
							const day = index + 1;
							return (
								<button
									className={cx(
										'grid cursor-pointer place-items-center rounded-full border-0',
										cell,
										day === value.day
											? 'bg-accent text-on-accent font-bold'
											: 'text-text bg-transparent hover:bg-text/6',
									)}
									key={day}
									onClick={() => props.onChange({ ...value, day })}
									type="button"
								>
									{day}
								</button>
							);
						})}
					</div>
				</>
			) : null}

			{view === 'months' ? (
				<div className="grid grid-cols-3 gap-1.5">
					{MONTHS.map((month, index) => (
						<button
							className={cx(
								'cursor-pointer rounded-[9px] border-0 py-3 text-xs',
								index + 1 === value.month
									? 'bg-accent text-on-accent font-bold'
									: 'text-muted hover:text-text bg-transparent font-semibold hover:bg-text/6',
							)}
							key={month}
							onClick={() => {
								props.onChange({
									...value,
									month: index + 1,
									day: Math.min(value.day, new Date(value.year, index + 1, 0).getDate()),
								});
								setView('days');
							}}
							type="button"
						>
							{month.slice(0, 3)}
						</button>
					))}
				</div>
			) : null}

			{view === 'years' ? (
				<YearScroller
					maxYear={latestYear}
					minYear={minYear}
					onPick={(year) => {
						props.onChange({
							...value,
							year,
							day: Math.min(value.day, new Date(year, value.month, 0).getDate()),
						});
						setView('days');
					}}
					size={size}
					value={value.year}
				/>
			) : null}
		</div>
	);
}

/** Scrollable year grid filling the panel, selected year centered on open (2l). */
function YearScroller(props: {
	readonly maxYear: number;
	readonly minYear: number;
	onPick(year: number): void;
	readonly size: 'md' | 'sm';
	readonly value: number;
}) {
	const { maxYear, minYear, size, value } = props;
	const scrollRef = useRef<HTMLDivElement>(null);
	const selectedRef = useRef<HTMLButtonElement>(null);

	useEffect(() => {
		const container = scrollRef.current;
		const selected = selectedRef.current;
		if (container && selected) {
			container.scrollTop = selected.offsetTop - container.clientHeight / 2 + selected.clientHeight / 2;
		}
	}, []);

	return (
		<div className="relative overflow-hidden rounded-[9px]">
			<div className={cx('overflow-y-auto', size === 'md' ? 'h-[248px]' : 'h-[196px]')} ref={scrollRef}>
				<div className="grid grid-cols-3 gap-1.5">
					{Array.from({ length: maxYear - minYear + 1 }, (_, index) => {
						const year = minYear + index;
						return (
							<button
								className={cx(
									'cursor-pointer rounded-[9px] border-0 py-3',
									size === 'md' ? 'text-[13px]' : 'text-xs',
									year === value
										? 'bg-accent text-on-accent font-bold'
										: 'text-muted hover:text-text bg-transparent font-semibold hover:bg-text/6',
								)}
								key={year}
								onClick={() => props.onPick(year)}
								ref={year === value ? selectedRef : undefined}
								type="button"
							>
								{year}
							</button>
						);
					})}
				</div>
			</div>
			<div className="pointer-events-none absolute inset-x-0 top-0 h-5.5 bg-gradient-to-b from-surface-2 to-transparent" />
			<div className="pointer-events-none absolute inset-x-0 bottom-0 h-5.5 bg-gradient-to-t from-surface-2 to-transparent" />
		</div>
	);
}
