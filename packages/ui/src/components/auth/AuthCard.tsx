import type { ReactNode } from 'react';

import { cx } from '../../styles/cva.js';
import { Wordmark } from '../Wordmark.js';

export type AuthCardProps = {
	readonly children: ReactNode;
	readonly className?: string;
	/** Centered muted line under the wordmark. */
	readonly subtitle?: ReactNode;
	readonly withWordmark?: boolean;
};

/** The floating sign-in / onboarding card. On small screens it flattens into the page. */
export function AuthCard({ children, className, subtitle, withWordmark }: AuthCardProps) {
	return (
		<div
			className={cx(
				// woof-auth lets inputs/code cells swap to a surface bg on flattened mobile pages (1e/1i)
				'woof-auth w-full max-w-[392px] sm:bg-surface sm:border-line sm:rounded-[20px] sm:border sm:p-6 sm:shadow-[0_24px_50px_rgba(0,0,0,0.35)]',
				className,
			)}
		>
			{withWordmark ? (
				<div className="mb-1 flex items-center justify-center">
					<Wordmark />
				</div>
			) : null}
			{subtitle ? <p className="text-muted mb-5 text-center text-[13px]">{subtitle}</p> : null}
			{children}
		</div>
	);
}

/** Legal footer: age gate + terms/privacy links. Borderless two-liner on phones (1e). */
export function AuthCardFooter({ className }: { readonly className?: string }) {
	return (
		<p
			className={cx(
				'border-line text-muted mt-4.5 border-t pt-3.5 text-center text-[11.5px] max-sm:border-t-0 max-sm:pt-1',
				className,
			)}
		>
			You must be 16 or older to use woof.ing<span className="max-sm:hidden"> · </span>
			<br className="sm:hidden" />
			<a className="text-accent-ink no-underline" href="/terms">
				Terms
			</a>{' '}
			·{' '}
			<a className="text-accent-ink no-underline" href="/privacy">
				Privacy
			</a>
		</p>
	);
}
