import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import { cva, cx } from '../styles/cva.js';

const cellStyles = cva({
	base: [
		'bg-bg border-line grid place-items-center rounded-[10px] border text-center font-mono font-bold caret-transparent transition-[border-color,box-shadow] outline-none',
		'focus:border-[1.5px] focus:[border-color:color-mix(in_srgb,var(--accent)_65%,var(--line))] focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--accent)_14%,transparent)]',
		'disabled:cursor-default',
		// inside auth screens the page flattens to --bg on phones, so cells lift to --surface (1i)
		'max-sm:in-[.woof-auth]:bg-surface',
	],
	variants: {
		size: {
			// 8-char grouped codes (email / step-up)
			sm: 'h-11 w-[33px] text-[17px]',
			// 6-digit TOTP — bigger touch targets on phones (1i)
			md: 'h-13 w-11 rounded-xl text-[22px] max-sm:in-[.woof-auth]:h-[54px] max-sm:in-[.woof-auth]:w-[46px]',
		},
	},
	defaultVariants: {
		size: 'md',
	},
});

export type CodeInputProps = {
	readonly 'aria-label': string;
	readonly autoFocus?: boolean;
	readonly className?: string;
	/** 'digits' restricts to 0-9, 'alnum' uppercases (email codes). */
	readonly format?: 'alnum' | 'digits';
	/** Cells per group; a dash separator renders between groups. */
	readonly groupSize?: number;
	readonly isDisabled?: boolean;
	readonly length: number;
	/** Receives the typed characters in order (gaps collapse), so `length` only matches when every cell is filled. */
	onChange(next: string): void;
	onComplete?(code: string): void;
	readonly size?: 'md' | 'sm';
	readonly value: string;
};

/**
 * Segmented one-time-code input: one real input per cell. Any cell can be clicked and
 * typed into directly (cells hold position, gaps allowed until complete), and password
 * managers anchor their autofill to the first cell.
 */
export function CodeInput(props: CodeInputProps) {
	const { autoFocus, className, format = 'digits', groupSize, isDisabled, length, size = 'md', value } = props;
	const refs = useRef<(HTMLInputElement | null)[]>([]);
	// cells own their positions; the value prop only resets (parent cleared) or replaces wholesale
	const [chars, setChars] = useState<string[]>(() => Array.from({ length }, (_, index) => value[index] ?? ''));

	useEffect(() => {
		if (value === '') {
			setChars(Array.from({ length }, () => ''));
		} else if (value.length === length) {
			setChars([...value]);
		}
	}, [value, length]);

	function normalize(raw: string) {
		const cleaned = format === 'digits' ? raw.replaceAll(/\D/g, '') : raw.replaceAll(/[^a-z0-9]/gi, '').toUpperCase();
		return cleaned.slice(0, length);
	}

	function commit(next: string[], focusIndex?: number) {
		setChars(next);
		if (focusIndex !== undefined) {
			refs.current[Math.min(focusIndex, length - 1)]?.focus();
		}

		const joined = next.join('');
		props.onChange(joined);
		if (next.every(Boolean)) {
			props.onComplete?.(joined);
		}
	}

	const cells = Array.from({ length }, (_, index) => (
		<input
			aria-label={`${props['aria-label']} — character ${index + 1} of ${length}`}
			autoComplete={index === 0 ? 'one-time-code' : 'off'}
			autoFocus={autoFocus && index === 0}
			className={cellStyles({ size })}
			disabled={isDisabled}
			inputMode={format === 'digits' ? 'numeric' : 'text'}
			key={index}
			onChange={(event) => {
				const typed = normalize(event.currentTarget.value);
				if (typed.length > 1) {
					// autofill or multi-char entry: treat as the whole code from the start
					commit(
						Array.from({ length }, (_, cell) => typed[cell] ?? ''),
						typed.length,
					);
					return;
				}

				if (typed.length === 1) {
					const next = [...chars];
					next[index] = typed;
					commit(next, index + 1);
				}
			}}
			onFocus={(event) => event.currentTarget.select()}
			onKeyDown={(event) => {
				if (event.key === 'Backspace') {
					event.preventDefault();
					const next = [...chars];
					if (next[index]) {
						next[index] = '';
						commit(next, index);
					} else if (index > 0) {
						next[index - 1] = '';
						commit(next, index - 1);
					}
				} else if (event.key === 'ArrowLeft' && index > 0) {
					event.preventDefault();
					refs.current[index - 1]?.focus();
				} else if (event.key === 'ArrowRight' && index < length - 1) {
					event.preventDefault();
					refs.current[index + 1]?.focus();
				}
			}}
			onPaste={(event) => {
				event.preventDefault();
				const pasted = normalize(event.clipboardData.getData('text'));
				if (pasted) {
					commit(
						Array.from({ length }, (_, cell) => pasted[cell] ?? ''),
						pasted.length,
					);
				}
			}}
			ref={(element) => {
				refs.current[index] = element;
			}}
			value={chars[index] ?? ''}
		/>
	));

	const groups: ReactNode[] = [];
	if (groupSize && groupSize < length) {
		for (let index = 0; index < cells.length; index += groupSize) {
			if (index > 0) {
				groups.push(<span aria-hidden className="bg-muted h-0.5 w-2 shrink-0 rounded-sm" key={`sep-${index}`} />);
			}

			groups.push(...cells.slice(index, index + groupSize));
		}
	} else {
		groups.push(...cells);
	}

	return (
		<div
			className={cx(
				'flex items-center justify-center gap-1.5',
				size === 'md' && 'gap-2',
				isDisabled && 'opacity-45',
				className,
			)}
		>
			{groups}
		</div>
	);
}
