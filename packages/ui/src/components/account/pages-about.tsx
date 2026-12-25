import { useState } from 'react';
import type { ReactNode } from 'react';
import { Button as RACButton } from 'react-aria-components';

import { cx } from '../../styles/cva.js';
import { ArrowUpRightIcon, CopyIcon, FileTextIcon, LockIcon, MessagesIcon } from '../icons/glyphs.js';
import { PawIcon } from '../navbar/icons.js';
import { useAccountPanel } from './context.js';
import { SettingsCard } from './primitives.js';

/** About — versions, changelog, quick links (9a). */
export function AboutPage() {
	const panel = useAccountPanel();
	const { about } = panel.data;
	const [copied, setCopied] = useState(false);

	const versionRows = [
		['app', `${about.hostApp.toLowerCase()} ${about.hostVersion}`],
		['account', about.accountVersion],
		['api', about.api],
		['build', about.build],
	] as const;

	return (
		<div className="grid max-w-[600px] gap-4">
			<SettingsCard>
				<div className="mb-3 flex items-center gap-3.25">
					<PawIcon className="text-accent-text size-8.5 shrink-0" />
					<div className="min-w-0 flex-1">
						<b className="font-rounded block text-[14.5px] font-extrabold">
							woof<b className="text-accent-text">.ing</b>
						</b>
						<span className="text-muted text-xs">
							{about.hostApp} · connected as @{panel.data.user.username}
						</span>
					</div>
					<RACButton
						className="border-line text-text inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border bg-transparent px-3.25 py-1.5 text-xs font-semibold transition-colors hover:bg-text/5"
						onPress={() => {
							void navigator.clipboard?.writeText(versionRows.map(([key, value]) => `${key}: ${value}`).join('\n'));
							setCopied(true);
						}}
					>
						<CopyIcon className="size-3" />
						{copied ? 'Copied' : 'Copy info'}
					</RACButton>
				</div>
				<div className="grid grid-cols-2 gap-2 font-mono text-xs max-sm:grid-cols-1">
					{versionRows.map(([key, value]) => (
						<div className="border-line bg-bg flex justify-between gap-2.5 rounded-[9px] border px-3 py-2" key={key}>
							<span className="text-muted">{key}</span>
							<span className="truncate">{value}</span>
						</div>
					))}
				</div>
			</SettingsCard>

			<SettingsCard>
				<div className="mb-1 flex items-baseline justify-between gap-3">
					<h4 className="m-0 text-[13.5px] font-bold">What’s new</h4>
					<a className="text-accent-text text-xs font-semibold no-underline" href="https://woof.ing/blog/changelog">
						Full changelog
					</a>
				</div>
				{about.changelog.map((entry, index) => (
					<div
						className={cx(
							'py-2.5',
							index < about.changelog.length - 1 && 'border-line border-b',
							index === about.changelog.length - 1 && 'pb-0.5',
						)}
						key={entry.version}
					>
						<div className="mb-0.75 flex items-center gap-2">
							<b className="text-[13px] font-bold">{entry.version}</b>
							{entry.isCurrent ? (
								<span className="text-accent-text bg-accent/14 rounded-full px-1.75 py-0.5 text-[10px] font-extrabold tracking-wide">
									CURRENT
								</span>
							) : null}
							<span className="text-muted text-[11px]">{entry.date}</span>
						</div>
						<span className="text-muted text-[12.5px]">{entry.summary}</span>
					</div>
				))}
			</SettingsCard>

			<div className="grid grid-cols-3 gap-2.5 max-sm:grid-cols-1">
				<QuickLink href="https://woof.ing/legal/terms" icon={<FileTextIcon />} label="Terms of Service" />
				<QuickLink href="https://woof.ing/legal/privacy" icon={<LockIcon />} label="Privacy Policy" />
				<QuickLink accent href="https://support.woof.ing" icon={<MessagesIcon />} label="Get support" />
			</div>
		</div>
	);
}

function QuickLink({
	accent,
	href,
	icon,
	label,
}: {
	readonly accent?: boolean;
	readonly href: string;
	readonly icon: ReactNode;
	readonly label: string;
}) {
	return (
		<a
			className={cx(
				'flex items-center gap-2.5 rounded-xl border px-3.5 py-3 no-underline transition-colors',
				accent
					? 'text-text [border-color:color-mix(in_srgb,var(--accent)_25%,var(--line))] [background:color-mix(in_srgb,var(--accent)_8%,var(--surface))]'
					: 'border-line bg-surface text-text hover:[border-color:color-mix(in_srgb,var(--accent)_40%,var(--line))]',
			)}
			href={href}
			rel="noreferrer"
			target="_blank"
		>
			<span className={cx('shrink-0 [&_svg]:size-4', accent ? 'text-accent-ink' : 'text-muted')}>{icon}</span>
			<span className="flex-1 text-[12.5px] font-semibold">{label}</span>
			<ArrowUpRightIcon className="text-muted size-3 shrink-0" />
		</a>
	);
}
