import type { ReactNode } from 'react';
import { Checkbox as RACCheckbox, composeRenderProps } from 'react-aria-components';
import type { CheckboxProps as RACCheckboxProps } from 'react-aria-components';

import { cva } from '../styles/cva.js';
import type { VariantProps } from '../styles/cva.js';

const checkboxStyles = cva({
	base: 'group flex cursor-pointer items-start gap-2.5 font-sans text-[13px] leading-snug disabled:cursor-default disabled:opacity-45',
	variants: {
		variant: {
			// bare checkbox + label (email opt-in rows)
			plain: 'text-muted gap-2.5 text-xs',
			// bordered card row (agreement checkboxes)
			card: 'border-line bg-bg text-text rounded-xl border px-3.5 py-3',
			// dashed accent card (critical notices slot)
			notice: 'border-accent/35 bg-accent/5 text-text rounded-xl border border-dashed px-3.5 py-3',
		},
	},
	defaultVariants: {
		variant: 'plain',
	},
});

const boxStyles = cva({
	base: [
		'border-line mt-px grid size-[18px] shrink-0 place-items-center rounded-[5px] border-[1.5px] transition-colors',
		'group-selected:border-accent group-selected:bg-accent',
		// The arbitrary group variant is the no-JavaScript fallback (see focusRingFallback). It names
		// react-aria's own hidden input, so a link inside the label does not ring the box.
		'outline-accent outline-0 outline-offset-2 group-focus-visible:outline-2 group-[:has(>span>input:focus-visible):not([data-focused])]:outline-2',
	],
	variants: {
		variant: {
			plain: 'bg-bg size-4 rounded',
			card: 'bg-surface',
			notice: 'bg-surface',
		},
	},
	defaultVariants: {
		variant: 'plain',
	},
});

export type CheckboxProps = Omit<RACCheckboxProps, 'children'> &
	VariantProps<typeof checkboxStyles> & {
		children?: ReactNode;
	};

export function Checkbox({ children, variant, ...props }: CheckboxProps) {
	return (
		<RACCheckbox
			{...props}
			className={composeRenderProps(props.className, (className) => checkboxStyles({ variant, className }))}
		>
			{({ isSelected }) => (
				<>
					<span className={boxStyles({ variant })}>
						{isSelected ? (
							<svg
								aria-hidden
								className="text-on-accent size-3"
								fill="none"
								stroke="currentColor"
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth="3"
								viewBox="0 0 24 24"
							>
								<path d="M20 6 9 17l-5-5" />
							</svg>
						) : null}
					</span>
					<span>{children}</span>
				</>
			)}
		</RACCheckbox>
	);
}
