import type { ReactNode } from 'react';

import { cx } from '../../styles/cva.js';
import { DiscordIcon, GoogleIcon } from '../icons/brands.js';
import { MailIcon, PasskeyIcon } from '../icons/glyphs.js';
import type { SessionMethod } from './types.js';

/** Rounded settings card (the section container on every page). */
export function SettingsCard({
	children,
	className,
	tone = 'default',
}: {
	readonly children: ReactNode;
	readonly className?: string;
	readonly tone?: 'danger' | 'default' | 'staff' | 'warning';
}) {
	const tones = {
		default: 'border-line [background:color-mix(in_srgb,var(--surface-2)_55%,var(--surface))]',
		danger: 'border-danger/40 [background:color-mix(in_srgb,var(--danger)_4%,var(--surface))]',
		warning: 'border-warning/40 [background:color-mix(in_srgb,var(--warning)_7%,var(--surface))]',
		staff:
			'border-dashed [border-color:color-mix(in_srgb,var(--accent-moderation)_55%,transparent)] [background:color-mix(in_srgb,var(--accent-moderation)_6%,var(--surface))]',
	} as const;
	return <section className={cx('rounded-[14px] border px-5 py-4', tones[tone], className)}>{children}</section>;
}

export function SettingsCardHeader({
	action,
	meta,
	title,
}: {
	readonly action?: ReactNode;
	readonly meta?: ReactNode;
	readonly title: ReactNode;
}) {
	return (
		<div className="mb-1 flex items-baseline justify-between gap-3">
			<h4 className="m-0 text-[13.5px] font-bold">{title}</h4>
			{meta ? <span className="text-muted text-[11.5px]">{meta}</span> : null}
			{action}
		</div>
	);
}

/** icon · title/meta · trailing actions — the row used across every settings card. */
export function SettingsRow({
	actions,
	children,
	className,
	icon,
	iconClassName,
	meta,
	title,
	withDivider = true,
}: {
	readonly actions?: ReactNode;
	readonly children?: ReactNode;
	readonly className?: string;
	readonly icon?: ReactNode;
	readonly iconClassName?: string;
	readonly meta?: ReactNode;
	readonly title: ReactNode;
	readonly withDivider?: boolean;
}) {
	return (
		<div
			className={cx(
				'flex items-center gap-3 py-2.5',
				withDivider && 'border-line border-t first:border-t-0',
				className,
			)}
		>
			{icon ? (
				<span
					className={cx(
						'bg-bg border-line text-muted grid size-8.5 shrink-0 place-items-center rounded-full border [&_svg]:size-4',
						iconClassName,
					)}
				>
					{icon}
				</span>
			) : null}
			<div className="min-w-0 flex-1">
				<div className="flex flex-wrap items-center gap-1.5 text-[13px] font-semibold">{title}</div>
				{meta ? <div className="text-muted text-xs">{meta}</div> : null}
				{children}
			</div>
			{actions ? <div className="flex shrink-0 items-center gap-1.5">{actions}</div> : null}
		</div>
	);
}

export function PageTitle({ children, meta }: { readonly children: ReactNode; readonly meta?: ReactNode }) {
	return (
		<div className="mb-4 flex items-center gap-2.5">
			<h3 className="m-0 text-[17px] font-extrabold">{children}</h3>
			{meta}
		</div>
	);
}

/** Small "how this session signed in" chip. */
export function MethodChip({ method }: { readonly method: SessionMethod }) {
	const icons: Record<SessionMethod, ReactNode> = {
		passkey: <PasskeyIcon className="size-[11px]" />,
		discord: <DiscordIcon className="size-[11px]" />,
		google: <GoogleIcon className="size-[11px]" />,
		email: <MailIcon className="size-[11px]" />,
	};
	const labels: Record<SessionMethod, string> = {
		passkey: 'Passkey',
		discord: 'Discord',
		google: 'Google',
		email: 'Email link',
	};
	return (
		<span className="border-line bg-bg text-muted inline-flex items-center gap-1.25 rounded-full border px-2 py-0.5 text-[10.5px] font-bold">
			{icons[method]}
			{labels[method]}
		</span>
	);
}
