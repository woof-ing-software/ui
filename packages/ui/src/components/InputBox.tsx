import type { ReactNode } from 'react';

import { cva, cx } from '../styles/cva.js';
import type { VariantProps } from '../styles/cva.js';

const boxStyles = cva({
	// inside auth screens the page flattens to --bg on phones, so inputs lift to --surface (1e)
	base: 'bg-bg flex items-center gap-2 border transition-[border-color,box-shadow] max-sm:in-[.woof-auth]:bg-surface',
	variants: {
		shape: {
			pill: 'rounded-full px-3.5',
			rounded: 'rounded-xl px-3.5',
		},
		tone: {
			default:
				'border-line focus-within:border-[1.5px] focus-within:[border-color:color-mix(in_srgb,var(--accent)_60%,var(--line))] focus-within:shadow-[0_0_0_3px_color-mix(in_srgb,var(--accent)_12%,transparent)]',
			// permanently highlighted (the step's focal field)
			active:
				// these two tones look focused at rest, so focus needs its own cue: a ring
				'border-[1.5px] [border-color:color-mix(in_srgb,var(--accent)_60%,var(--line))] shadow-[0_0_0_3px_color-mix(in_srgb,var(--accent)_12%,transparent)] outline-accent outline-offset-2 has-[input:focus-visible]:outline-2',
			danger:
				'border-[1.5px] [border-color:color-mix(in_srgb,var(--danger)_60%,var(--line))] shadow-[0_0_0_3px_color-mix(in_srgb,var(--danger)_10%,transparent)] outline-danger outline-offset-2 has-[input:focus-visible]:outline-2',
		},
	},
	defaultVariants: {
		shape: 'rounded',
		tone: 'default',
	},
});

export type InputBoxProps = VariantProps<typeof boxStyles> & {
	readonly 'aria-label': string;
	readonly autoFocus?: boolean;
	readonly className?: string;
	readonly inputClassName?: string;
	onChange?(value: string): void;
	readonly placeholder?: string;
	/** Leading adornment: an icon or an "@" prefix. */
	readonly prefix?: ReactNode;
	/** Select-all on focus (prefilled values meant to be replaced). */
	readonly selectOnFocus?: boolean;
	/** Trailing adornment: usually a submit button. */
	readonly suffix?: ReactNode;
	readonly type?: string;
	readonly value: string;
};

/** The bordered input row used across auth cards, modals, and settings forms. */
export function InputBox(props: InputBoxProps) {
	const { className, inputClassName, prefix, shape, suffix, tone } = props;
	return (
		<div className={boxStyles({ shape, tone, className })}>
			{prefix ? <span className="text-muted shrink-0 text-sm [&_svg]:size-[15px]">{prefix}</span> : null}
			<input
				aria-label={props['aria-label']}
				autoFocus={props.autoFocus}
				className={cx(
					'text-text placeholder-muted/75 min-w-0 flex-1 border-0 bg-transparent py-2.75 text-sm outline-none',
					inputClassName,
				)}
				onChange={(event) => props.onChange?.(event.currentTarget.value)}
				onFocus={props.selectOnFocus ? (event) => event.currentTarget.select() : undefined}
				placeholder={props.placeholder}
				type={props.type}
				value={props.value}
			/>
			{suffix ? <span className="shrink-0">{suffix}</span> : null}
		</div>
	);
}
