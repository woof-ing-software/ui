import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Button as RACButton } from 'react-aria-components';

import { Avatar } from '../Avatar.js';
import { Badge } from '../Badge.js';
import { Button } from '../Button.js';
import {
	AlertTriangleIcon,
	BanIcon,
	CameraIcon,
	CheckIcon,
	ClockIcon,
	GlobeIcon,
	MailIcon,
	PlusIcon,
	ShieldCheckIcon,
} from '../icons/glyphs.js';
import { InputBox } from '../InputBox.js';
import { useAccountPanel } from './context.js';
import { SettingsCard, SettingsCardHeader } from './primitives.js';
import { LINK_META } from './provider-meta.js';
import type { CustomDomain, ProfileLink } from './types.js';

const BIO_LIMIT = 400;

function cxCounter(count: number) {
	const tone = count >= BIO_LIMIT ? 'text-danger' : count >= BIO_LIMIT - 40 ? 'text-warning' : 'text-muted';
	return `mt-1 px-0.5 text-right text-[11px] tabular-nums ${tone}`;
}

/** Profile — purely public-facing: avatar, display name, bio, links, domains (11c). */
export function ProfilePage() {
	const panel = useAccountPanel();
	const { data } = panel;
	const { user } = data;
	const [displayName, setDisplayName] = useState(user.displayName);
	const [bio, setBio] = useState(user.bio);
	const hasEmail = data.emails.length > 0;
	const isDirty = displayName !== user.displayName || bio !== user.bio;

	useEffect(() => {
		panel.registerUnsaved(
			isDirty
				? {
						onReset: () => {
							setDisplayName(user.displayName);
							setBio(user.bio);
						},
						onSave: () => panel.act({ type: 'profile-save', patch: { displayName, bio } }),
					}
				: null,
		);
		return () => panel.registerUnsaved(null);
		// eslint-disable-next-line react-hooks/exhaustive-deps -- panel identity churns with data; values below cover it
	}, [isDirty, displayName, bio, user]);

	return (
		<div className="grid max-w-[600px] gap-4">
			{hasEmail ? null : (
				<SettingsCard className="flex items-center gap-3.5 max-sm:flex-wrap" tone="warning">
					<span className="text-warning grid size-9 shrink-0 place-items-center rounded-full [background:color-mix(in_srgb,var(--warning)_18%,transparent)]">
						<MailIcon className="size-[17px]" />
					</span>
					<div className="min-w-0 flex-1">
						<b className="block text-[13px] font-bold">No email on this account</b>
						<span className="text-muted text-xs">
							If you lose access to Discord, there’s no way to recover your account. Add an email so we can always reach
							you.
						</span>
					</div>
					<RACButton
						className="bg-warning shrink-0 cursor-pointer rounded-full border-0 px-4 py-2 text-[12.5px] font-bold text-[#221a10] transition-[filter] hover:brightness-105"
						onPress={() => panel.navigate('email-privacy')}
					>
						Add an email
					</RACButton>
				</SettingsCard>
			)}

			<SettingsCard className="py-4.5">
				<div className="flex items-start gap-4.5 max-sm:flex-col">
					<div className="relative shrink-0">
						<Avatar name={user.displayName || user.username} size="xl" />
						<button
							aria-label="Change avatar"
							className="border-surface bg-accent text-on-accent absolute -right-0.5 -bottom-0.5 grid size-6.5 cursor-pointer place-items-center rounded-full border-2"
							type="button"
						>
							<CameraIcon className="size-3.25" />
						</button>
					</div>
					<div className="grid w-full flex-1 gap-3">
						<div>
							<FieldLabel optional>Display name</FieldLabel>
							<InputBox
								aria-label="Display name"
								inputClassName="py-2.25 text-[13.5px]"
								onChange={setDisplayName}
								placeholder={`@${user.username}`}
								value={displayName}
							/>
							<p className="text-muted mt-1.5 px-0.5 text-[11.5px]">
								Leave it empty and we’ll show your username instead.
							</p>
						</div>

						<div>
							<FieldLabel>Bio</FieldLabel>
							<textarea
								aria-label="Bio"
								className="border-line bg-bg text-text max-h-40 min-h-[58px] w-full resize-y rounded-[10px] border px-3 py-2.25 text-[13.5px] outline-none focus:border-accent/60"
								maxLength={BIO_LIMIT}
								onChange={(event) => setBio(event.currentTarget.value.slice(0, BIO_LIMIT))}
								rows={2}
								value={bio}
							/>
							<p className={cxCounter(bio.length)}>
								{bio.length} / {BIO_LIMIT}
							</p>
						</div>
					</div>
				</div>
			</SettingsCard>

			<SettingsCard>
				<SettingsCardHeader meta="Opt-in — shown on your public profile" title="Profile links" />
				{data.profileLinks.map((link) => (
					<ProfileLinkRow key={link.id} link={link} />
				))}
			</SettingsCard>

			<SettingsCard>
				<SettingsCardHeader meta="Verified domains show on your profile" title="Custom domains" />
				{data.customDomains.map((domain) => (
					<CustomDomainRow domain={domain} key={domain.id} />
				))}
				<div className={data.customDomains.length > 0 ? 'border-line border-t pt-2.5 pb-0.5' : 'pt-1 pb-0.5'}>
					<RACButton
						className="border-line text-muted hover:text-text inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-dashed bg-transparent px-3 py-1.25 text-xs font-semibold transition-colors"
						onPress={() => panel.openFlow({ kind: 'add-domain' })}
					>
						<PlusIcon className="size-3" />
						Add custom domain
					</RACButton>
				</div>
			</SettingsCard>
		</div>
	);
}

function RemoveButton(props: { onPress(): void }) {
	return (
		<RACButton
			className="text-muted hover:text-danger shrink-0 cursor-pointer border-0 bg-transparent text-[12.5px] font-semibold"
			onPress={() => props.onPress()}
		>
			Remove
		</RACButton>
	);
}

function AppealButton(props: { onPress(): void }) {
	return (
		<RACButton
			className="border-line text-text shrink-0 cursor-pointer rounded-full border bg-transparent px-3.5 py-1.25 text-[12.5px] font-semibold hover:bg-text/5"
			onPress={() => props.onPress()}
		>
			Appeal
		</RACButton>
	);
}

function SuspendedMeta(props: { onSeeReason(): void }) {
	return (
		<span className="text-danger text-[11.5px]">
			Suspended — hidden from your profile ·{' '}
			<button
				className="text-danger cursor-pointer border-0 bg-transparent p-0 text-[11.5px] font-bold underline underline-offset-3"
				onClick={() => props.onSeeReason()}
				type="button"
			>
				See reason
			</button>
		</span>
	);
}

function ProfileLinkRow({ link }: { readonly link: ProfileLink }) {
	const panel = useAccountPanel();
	const meta = LINK_META[link.kind];

	if (link.suspension) {
		return (
			<div className="border-line flex items-center gap-3 border-t py-2.5 first:border-t-0 max-sm:flex-wrap">
				<span className="bg-danger/14 text-danger grid size-8.5 shrink-0 place-items-center rounded-[9px] [&_svg]:size-4">
					<BanIcon />
				</span>
				<div className="min-w-0 flex-1">
					<b className="block truncate text-[13px] font-semibold line-through [text-decoration-color:color-mix(in_srgb,var(--danger)_60%,transparent)]">
						{meta.name} <span className="font-medium">· {link.url}</span>
					</b>
					<SuspendedMeta onSeeReason={() => panel.openFlow({ kind: 'suspension', target: { type: 'link', link } })} />
				</div>
				{link.suspension.appeal === 'pending' ? (
					<span className="border-line text-muted inline-flex shrink-0 items-center gap-1.25 rounded-full border px-3 py-1.25 text-[12.5px] font-semibold">
						<ClockIcon className="size-3" />
						Appeal pending
					</span>
				) : (
					<AppealButton onPress={() => panel.act({ type: 'appeal', target: 'link', id: link.id })} />
				)}
				<RemoveButton onPress={() => panel.act({ type: 'link-remove', id: link.id })} />
			</div>
		);
	}

	return (
		<div className="border-line flex items-center gap-3 border-t py-2.5 first:border-t-0">
			<span className={`grid size-8.5 shrink-0 place-items-center rounded-[9px] ${meta.tint} [&_svg]:size-4`}>
				{meta.icon}
			</span>
			<div className="min-w-0 flex-1">
				<b className="block text-[13px] font-semibold">{meta.name}</b>
				<span className="text-muted block truncate text-xs">{link.url ?? 'Not added'}</span>
			</div>
			{link.url ? (
				<RemoveButton onPress={() => panel.act({ type: 'link-remove', id: link.id })} />
			) : (
				<Button onPress={() => panel.openFlow({ kind: 'add-link', link })} size="sm" variant="secondary">
					Add
				</Button>
			)}
		</div>
	);
}

function CustomDomainRow({ domain }: { readonly domain: CustomDomain }) {
	const panel = useAccountPanel();
	const remove = <RemoveButton onPress={() => panel.act({ type: 'domain-remove', id: domain.id })} />;

	if (domain.status === 'suspended') {
		return (
			<div className="border-line flex items-center gap-3 border-t py-2.5 first:border-t-0 max-sm:flex-wrap">
				<span className="bg-danger/14 text-danger grid size-8.5 shrink-0 place-items-center rounded-[9px] [&_svg]:size-4">
					<BanIcon />
				</span>
				<div className="min-w-0 flex-1">
					<b className="block truncate text-[13px] font-semibold line-through [text-decoration-color:color-mix(in_srgb,var(--danger)_60%,transparent)]">
						{domain.domain}
					</b>
					<SuspendedMeta
						onSeeReason={() => panel.openFlow({ kind: 'suspension', target: { type: 'domain', domain } })}
					/>
				</div>
				{domain.suspension?.appeal === 'pending' ? (
					<span className="border-line text-muted inline-flex shrink-0 items-center gap-1.25 rounded-full border px-3 py-1.25 text-[12.5px] font-semibold">
						<ClockIcon className="size-3" />
						Appeal pending
					</span>
				) : (
					<AppealButton onPress={() => panel.act({ type: 'appeal', target: 'domain', id: domain.id })} />
				)}
				{remove}
			</div>
		);
	}

	return (
		<div className="border-line flex items-center gap-3 border-t py-2.5 first:border-t-0 max-sm:flex-wrap">
			<span className="bg-text/7 text-muted grid size-8.5 shrink-0 place-items-center rounded-[9px] [&_svg]:size-4">
				<GlobeIcon />
			</span>
			<div className="min-w-0 flex-1">
				<b className="block truncate text-[13px] font-semibold">{domain.domain}</b>
				{domain.status === 'verified' ? (
					<span className="text-success inline-flex items-center gap-1.25 text-[11.5px]">
						<CheckIcon className="size-[11px]" />
						Verified · {domain.method === 'https-file' ? 'HTTPS' : 'DNS'} · {domain.verifiedAt}
					</span>
				) : (
					<span className="text-warning inline-flex items-center gap-1.25 text-[11.5px]">
						<ClockIcon className="size-[11px]" />
						{domain.method === 'https-file' ? 'Waiting for the HTTPS file' : 'Waiting for DNS record'}
					</span>
				)}
			</div>
			{domain.status === 'pending' ? (
				<RACButton
					className="border-line text-text shrink-0 cursor-pointer rounded-full border bg-transparent px-3.5 py-1.25 text-[12.5px] font-semibold hover:bg-text/5"
					onPress={() => panel.openFlow({ kind: 'verify-domain', domain })}
				>
					Verify
				</RACButton>
			) : null}
			{remove}
		</div>
	);
}

export function StandingPage() {
	const panel = useAccountPanel();
	const { data } = panel;
	const active = data.warnings.find((warning) => !warning.expired);
	const history = data.warnings.filter((warning) => warning.expired);

	const tiers = [
		{
			id: 'good',
			title: 'Good standing',
			sub: 'No active issues.',
			icon: <ShieldCheckIcon className="size-4" />,
			tint: 'text-success [background:color-mix(in_srgb,var(--success)_14%,transparent)]',
		},
		{
			id: 'warned',
			title: 'Warned',
			sub: `${data.warnings.filter((warning) => !warning.expired).length || 1} active warning.`,
			icon: <AlertTriangleIcon className="size-4" />,
			tint: 'text-warning [background:color-mix(in_srgb,var(--warning)_18%,transparent)]',
		},
		{
			id: 'suspended',
			title: 'Suspended',
			sub: 'Access paused.',
			icon: <BanIcon className="size-4" />,
			tint: 'text-danger [background:color-mix(in_srgb,var(--danger)_14%,transparent)]',
		},
	] as const;

	return (
		<div>
			<div className="mb-4 grid grid-cols-3 gap-2.5 max-sm:grid-cols-1">
				{tiers.map((tier) => {
					const isCurrent = data.standing === tier.id;
					return (
						<div
							className={
								isCurrent
									? 'bg-surface relative rounded-[14px] border-[1.5px] px-3.75 py-3.25 [border-color:color-mix(in_srgb,var(--warning)_55%,var(--line))] shadow-[0_0_0_3px_color-mix(in_srgb,var(--warning)_12%,transparent)] [background:color-mix(in_srgb,var(--warning)_8%,var(--surface))]'
									: 'border-line bg-surface rounded-[14px] border px-3.75 py-3.25 opacity-55'
							}
							key={tier.id}
						>
							{isCurrent ? (
								<Badge className="absolute top-2.75 right-3" variant="warning">
									You
								</Badge>
							) : null}
							<span className={`mb-2 inline-grid size-8 place-items-center rounded-full ${tier.tint}`}>
								{tier.icon}
							</span>
							<b className="block text-[13px] font-bold">{tier.title}</b>
							<span className="text-muted text-[11.5px]">{tier.sub}</span>
						</div>
					);
				})}
			</div>

			{active ? (
				<>
					<p className="text-muted mb-2 text-[10.5px] font-extrabold tracking-wider uppercase">Active warning</p>
					<SettingsCard className="mb-3.5" tone="warning">
						<div className="flex items-start gap-3.25 max-sm:flex-wrap">
							<span className="text-warning grid size-9.5 shrink-0 place-items-center rounded-full [background:color-mix(in_srgb,var(--warning)_18%,transparent)]">
								<AlertTriangleIcon className="size-[19px]" />
							</span>
							<div className="min-w-0 flex-1">
								<b className="block text-sm font-bold">You received a warning</b>
								<p className="mt-1 mb-2.5 text-[13px]">{active.reason}</p>
								<div className="grid grid-cols-[1fr_1fr_1.2fr] gap-2.5 border-t pt-2.5 [border-color:color-mix(in_srgb,var(--warning)_22%,var(--line))] max-sm:grid-cols-1">
									<div>
										<span className="text-muted block text-[9.5px] font-extrabold tracking-wider">ISSUED</span>
										<b className="text-[12.5px] font-semibold">{active.issuedAt}</b>
									</div>
									<div>
										<span className="text-muted block text-[9.5px] font-extrabold tracking-wider">EXPIRES</span>
										<b className="text-[12.5px] font-semibold">
											{active.expiresAt}{' '}
											{active.expiresIn ? <span className="text-muted font-medium">· {active.expiresIn}</span> : null}
										</b>
									</div>
									<div>
										<span className="text-muted block text-[9.5px] font-extrabold tracking-wider">REFERENCE</span>
										<b className="font-mono text-[12.5px] font-semibold">{active.reference}</b>
									</div>
								</div>
							</div>
							<Button size="sm" variant="secondary">
								Appeal
							</Button>
						</div>
					</SettingsCard>
				</>
			) : null}

			<div className="mb-2 flex items-baseline justify-between gap-3">
				<p className="text-muted m-0 text-[10.5px] font-extrabold tracking-wider uppercase">History</p>
				<span className="text-muted text-[11px]">Always visible — expired items can no longer be appealed</span>
			</div>
			<div className="border-line bg-surface mb-4 max-h-[190px] overflow-y-auto rounded-[14px] border">
				{history.map((warning) => (
					<div
						className="border-line flex items-start gap-2.75 border-t px-4 py-2.75 first:border-t-0"
						key={warning.id}
					>
						<span className="bg-bg border-line text-muted grid size-7 shrink-0 place-items-center rounded-full border">
							<AlertTriangleIcon className="size-3.25" />
						</span>
						<div className="min-w-0 flex-1">
							<b className="block text-[12.5px] font-semibold">{warning.reason}</b>
							<span className="text-muted text-[11px]">
								Issued {warning.issuedAt} → expired {warning.expiresAt} ·{' '}
								<span className="font-mono">{warning.reference}</span>
							</span>
						</div>
						<Badge>Expired</Badge>
					</div>
				))}
			</div>
			<p className="text-muted m-0 text-[11.5px]">
				Warnings expire on their own. Repeated or severe violations can lead to suspension.
			</p>
		</div>
	);
}

function FieldLabel({ children, optional }: { readonly children: ReactNode; readonly optional?: boolean }) {
	return (
		<label className="text-muted mb-1.5 block text-[11px] font-extrabold tracking-wide uppercase">
			{children}
			{optional ? <span className="font-semibold tracking-normal normal-case"> · optional</span> : null}
		</label>
	);
}
