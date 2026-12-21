import type { ReactNode } from 'react';
import { Button as RACButton, composeRenderProps } from 'react-aria-components';
import type { ButtonProps as RACButtonProps } from 'react-aria-components';

import { cva } from '../styles/cva.js';
import type { VariantProps } from '../styles/cva.js';
import { focusRing } from '../styles/focus-ring.js';
import { Badge } from './Badge.js';

const providerButtonStyles = cva({
	composes: [focusRing],
	base: 'flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full font-sans text-[13.5px] font-semibold whitespace-nowrap transition-colors max-sm:h-11',
	variants: {
		state: {
			default:
				'bg-surface-2 border-line text-text hover:[border-color:color-mix(in_srgb,var(--accent)_40%,var(--line))] border',
			// last-used provider promoted to the top of the card
			promoted:
				'text-text bg-surface-2 h-11 border font-bold [border-color:color-mix(in_srgb,var(--accent)_45%,var(--line))] shadow-[0_0_0_3px_color-mix(in_srgb,var(--accent)_12%,transparent)] max-sm:h-12',
			soon: 'border-line text-muted border border-dashed bg-transparent opacity-75',
		},
	},
	defaultVariants: {
		state: 'default',
	},
});

export type ProviderButtonProps = Omit<RACButtonProps, 'children'> &
	VariantProps<typeof providerButtonStyles> & {
		readonly badge?: ReactNode;
		readonly children: ReactNode;
		readonly icon?: ReactNode;
	};

/** Pill button for an OAuth provider (or any sign-in method) with its brand mark. */
export function ProviderButton({ badge, children, icon, state, ...props }: ProviderButtonProps) {
	return (
		<RACButton
			isDisabled={state === 'soon' || props.isDisabled}
			{...props}
			className={composeRenderProps(props.className, (className, renderProps) =>
				providerButtonStyles({ ...renderProps, state, className }),
			)}
		>
			{icon}
			{children}
			{state === 'soon' ? <Badge variant="accent">Soon</Badge> : badge}
		</RACButton>
	);
}
