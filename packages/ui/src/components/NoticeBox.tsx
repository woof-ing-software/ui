import type { ReactNode } from 'react';

import { cva } from '../styles/cva.js';
import type { VariantProps } from '../styles/cva.js';

const noticeStyles = cva({
	base: 'flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs leading-normal',
	variants: {
		tone: {
			accent: 'border-accent/30 bg-accent/7 text-text',
			danger: 'border-danger/40 bg-danger/8 text-text',
			warning: 'border-warning/40 bg-warning/7 text-text',
		},
	},
	defaultVariants: {
		tone: 'accent',
	},
});

export type NoticeBoxProps = VariantProps<typeof noticeStyles> & {
	readonly children: ReactNode;
	readonly className?: string;
	readonly icon?: ReactNode;
};

/** Inline callout (provider-shared-email bubble, no-email warning, save-your-codes, …). */
export function NoticeBox({ children, className, icon, tone }: NoticeBoxProps) {
	return (
		<div className={noticeStyles({ tone, className })}>
			{icon ? <span className="mt-px shrink-0 [&_svg]:size-4">{icon}</span> : null}
			<div className="min-w-0 flex-1">{children}</div>
		</div>
	);
}
