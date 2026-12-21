import { X } from 'lucide-react';
import { useId } from 'react';
import type { ReactNode } from 'react';
import {
	Button as RACButton,
	Link as RACLink,
	ToggleButton as RACToggleButton,
	ToggleButtonGroup as RACToggleButtonGroup,
	composeRenderProps,
} from 'react-aria-components';
import type { Key, PressEvent, ToggleButtonGroupProps as RACToggleButtonGroupProps } from 'react-aria-components';

import { cva, cx } from '../styles/cva.js';
import type { VariantProps } from '../styles/cva.js';
import { focusRing } from '../styles/focus-ring.js';
import type { StyleWithVars } from '../styles/style-props.js';

const chipStyles = cva({
	base: 'inline-flex items-center gap-1 rounded-full border font-sans font-semibold whitespace-nowrap no-underline transition-colors',
	variants: {
		size: {
			sm: 'px-2 py-0.5 text-[11px]/4',
			md: 'px-2.75 py-1 text-xs/4',
			lg: 'px-3.5 py-1.5 text-[12.5px]/4',
		},
		isSelected: {
			false: 'border-line text-muted',
			// ink is a step darker than accent-ink, which is under 4.5:1 on the tint in the light theme
			true: 'bg-accent/14 forced-colors:border-[Highlight] [border-color:color-mix(in_srgb,var(--accent)_55%,var(--line))] [color:color-mix(in_srgb,var(--accent)_calc(var(--ink-mix)*0.75),var(--text))]',
		},
		isInteractive: {
			true: 'cursor-pointer disabled:cursor-default disabled:opacity-45',
		},
	},
	compoundVariants: [
		{
			isInteractive: true,
			isSelected: false,
			className: 'hover:text-text hover:[border-color:color-mix(in_srgb,var(--accent)_40%,var(--line))]',
		},
		{
			isInteractive: true,
			isSelected: true,
			className: 'hover:bg-accent/20',
		},
	],
	defaultVariants: {
		size: 'md',
		isSelected: false,
	},
});

export type TagChipProps = Pick<VariantProps<typeof chipStyles>, 'size'> & {
	readonly children: ReactNode;
	readonly className?: string;
	/** Renders the chip as a link. A selected link chip is marked as the current page. */
	readonly href?: string;
	/** Key of the chip inside a `TagChipGroup`, which then owns its selected state. */
	readonly id?: Key;
	readonly isDisabled?: boolean;
	/** Accent styling. On a pressable chip this also makes it a toggle and sets `aria-pressed`. */
	readonly isSelected?: boolean;
	/** Renders the chip as a button. */
	onPress?(event: PressEvent): void;
	/**
	 * Adds a remove button after the label. The label itself is then plain text: `href` and `onPress` are ignored.
	 * Removing the chip unmounts the focused button, so move focus somewhere sensible in this callback.
	 */
	onRemove?(): void;
	readonly rel?: string;
	/** Accessible name of the remove button, read together with the chip's label. */
	readonly removeLabel?: string;
	readonly style?: StyleWithVars;
	readonly target?: string;
};

/**
 * Pill for a tag, category or filter. Plain text by default; a link with `href`, a button
 * (or toggle, once `isSelected` is passed) with `onPress`, removable with `onRemove`.
 * For a pick-one or pick-many set, give each chip an `id` and wrap them in `TagChipGroup`.
 * Scope `--accent` on the chip to colour its selected state.
 */
export function TagChip(props: TagChipProps) {
	const { children, className, href, isDisabled, isSelected, removeLabel = 'Remove', size, style } = props;
	const labelId = useId();
	const removeId = useId();

	if (props.onRemove) {
		return (
			<span
				className={chipStyles({ isSelected, size, className: cx('pr-1', isDisabled && 'opacity-45', className) })}
				style={style}
			>
				<span id={labelId}>{children}</span>
				<RACButton
					aria-label={removeLabel}
					aria-labelledby={`${removeId} ${labelId}`}
					className={(renderProps) =>
						cx(
							focusRing(renderProps),
							// the pseudo-element widens the hit area past the 16px glyph
							'hover:bg-text/12 hover:text-text relative grid size-4 cursor-pointer place-items-center rounded-full outline-offset-1 transition-colors before:absolute before:-inset-1.5 disabled:cursor-default',
						)
					}
					id={removeId}
					isDisabled={isDisabled}
					onPress={() => props.onRemove?.()}
				>
					<X aria-hidden size={11} strokeWidth={2.5} />
				</RACButton>
			</span>
		);
	}

	if (href) {
		return (
			<RACLink
				aria-current={isSelected ? 'page' : undefined}
				className={(renderProps) =>
					chipStyles({ isInteractive: true, isSelected, size, className: cx(focusRing(renderProps), className) })
				}
				href={href}
				isDisabled={isDisabled}
				onPress={(event) => props.onPress?.(event)}
				rel={props.rel}
				style={style}
				target={props.target}
			>
				{children}
			</RACLink>
		);
	}

	if (props.id !== undefined || (props.onPress && isSelected !== undefined)) {
		return (
			<RACToggleButton
				className={(renderProps) =>
					chipStyles({
						isInteractive: true,
						isSelected: renderProps.isSelected,
						size,
						className: cx(focusRing(renderProps), className),
					})
				}
				id={props.id}
				isDisabled={isDisabled}
				isSelected={isSelected}
				onPress={(event) => props.onPress?.(event)}
				style={style}
			>
				{children}
			</RACToggleButton>
		);
	}

	if (props.onPress) {
		return (
			<RACButton
				className={(renderProps) =>
					chipStyles({ isInteractive: true, size, className: cx(focusRing(renderProps), className) })
				}
				isDisabled={isDisabled}
				onPress={(event) => props.onPress?.(event)}
				style={style}
			>
				{children}
			</RACButton>
		);
	}

	return (
		<span className={chipStyles({ isSelected, size, className })} style={style}>
			{children}
		</span>
	);
}

export type TagChipGroupProps = RACToggleButtonGroupProps;

/**
 * A set of chips to pick from. `selectionMode="single"` (the default) exposes them as a
 * radio group with arrow-key navigation, `"multiple"` as a toolbar of toggles.
 */
export function TagChipGroup({ selectionMode = 'single', ...props }: TagChipGroupProps) {
	return (
		<RACToggleButtonGroup
			{...props}
			className={composeRenderProps(props.className, (className) => cx('flex flex-wrap gap-2', className))}
			selectionMode={selectionMode}
		/>
	);
}
