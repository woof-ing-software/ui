import type { ReactNode } from 'react';

import { cx } from '../styles/cva.js';

/** "── or continue with ──" separator row. */
export function OrDivider({
	children = 'or',
	className,
}: {
	readonly children?: ReactNode;
	readonly className?: string;
}) {
	return (
		<div
			aria-hidden
			className={cx('text-muted flex items-center gap-2.5 text-[11px] font-bold tracking-wider uppercase', className)}
		>
			<span className="bg-line h-px flex-1" />
			{children}
			<span className="bg-line h-px flex-1" />
		</div>
	);
}
