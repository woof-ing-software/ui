import { Button as RACButton } from 'react-aria-components';

import { Badge } from '../Badge.js';
import { Button, IconButton } from '../Button.js';
import {
	AlertTriangleIcon,
	AppWindowIcon,
	CheckIcon,
	ClockIcon,
	CloseIcon,
	DownloadIcon,
	LifeBuoyIcon,
	MailIcon,
	MonitorIcon,
	PasskeyIcon,
	PencilIcon,
	PlusIcon,
	RefreshIcon,
	SecurityKeyIcon,
	SmartphoneIcon,
	TrashIcon,
} from '../icons/glyphs.js';
import { NoticeBox } from '../NoticeBox.js';
import { Switch } from '../Switch.js';
import { useAccountPanel } from './context.js';
import { MethodChip, SettingsCard, SettingsCardHeader, SettingsRow } from './primitives.js';
import { PROVIDER_NAMES } from './provider-meta.js';
import type { Session } from './types.js';

function deviceIcon(kind: Session['deviceKind']) {
	switch (kind) {
		case 'mobile':
			return <SmartphoneIcon className="size-[17px]" />;
		case 'desktop-app':
			return <AppWindowIcon className="size-[17px]" />;
		case 'desktop':
			return <MonitorIcon className="size-[17px]" />;
	}
}

export function SecurityPage() {
	const panel = useAccountPanel();
	const { data } = panel;

	return (
		<div className="grid max-w-[640px] gap-4">
			<SettingsCard>
				<SettingsCardHeader
					action={
						<RACButton
							className="border-danger/40 text-danger cursor-pointer rounded-full border bg-transparent px-3.25 py-1.25 text-xs font-bold hover:bg-danger/8"
							onPress={() => panel.openFlow({ kind: 'sign-out-everywhere' })}
						>
							Sign out everywhere
						</RACButton>
					}
					title="Sessions"
				/>
				{data.sessions.map((session) =>
					session.isCurrent ? (
						<div
							className="border-accent/22 bg-accent/8 mb-1.5 flex items-center gap-3 rounded-xl border px-3 py-2.75"
							key={session.id}
						>
							<span className="bg-bg border-line text-muted grid size-9 shrink-0 place-items-center rounded-full border">
								{deviceIcon(session.deviceKind)}
							</span>
							<div className="min-w-0 flex-1">
								<div className="flex flex-wrap items-center gap-1.75">
									<b className="text-[13.5px] font-bold">{session.device}</b>
									<Badge variant="accent">Current</Badge>
									<MethodChip method={session.method} />
								</div>
								<span className="text-muted text-xs">
									{session.location} · {session.lastActive}
								</span>
							</div>
						</div>
					) : (
						<SettingsRow
							actions={
								<IconButton
									aria-label={`Sign out ${session.device}`}
									className="hover:bg-danger/12 hover:text-danger"
									onPress={() => panel.openFlow({ kind: 'kill-session', kill: session })}
									size="sm"
								>
									<CloseIcon className="size-[15px]" />
								</IconButton>
							}
							icon={deviceIcon(session.deviceKind)}
							key={session.id}
							meta={`${session.location} · ${session.lastActive}`}
							title={
								<>
									<b className="text-[13.5px] font-bold">{session.device}</b>
									<MethodChip method={session.method} />
								</>
							}
						/>
					),
				)}
				<p className="text-muted mt-1.5 mb-0 text-[11.5px]">Signing out a session asks you to confirm with 2FA.</p>
			</SettingsCard>

			<SettingsCard>
				<SettingsCardHeader
					action={
						<Button size="sm">
							<PlusIcon className="size-3.25" />
							Add passkey
						</Button>
					}
					title="Passkeys & security keys"
				/>
				{data.passkeys.map((passkey) => (
					<SettingsRow
						actions={
							<>
								<IconButton aria-label={`Rename ${passkey.name}`} size="sm">
									<PencilIcon className="size-3.5" />
								</IconButton>
								<IconButton aria-label={`Remove ${passkey.name}`} className="hover:text-danger" size="sm">
									<TrashIcon className="size-3.5" />
								</IconButton>
							</>
						}
						icon={
							passkey.kind === 'security-key' ? (
								<SecurityKeyIcon className="size-[15px]" />
							) : (
								<PasskeyIcon className="size-[15px]" />
							)
						}
						key={passkey.id}
						meta={`Added ${passkey.addedAt} · ${passkey.lastUsed}`}
						title={passkey.name}
					/>
				))}
			</SettingsCard>

			<SettingsCard className="flex items-center gap-3">
				<span className="bg-bg border-line text-muted grid size-8.5 shrink-0 place-items-center rounded-full border">
					<SmartphoneIcon className="size-4" />
				</span>
				<div className="min-w-0 flex-1">
					<b className="block text-[13.5px] font-bold">Authenticator app (TOTP)</b>
					<span className="text-muted text-xs">
						{data.totp.enabled ? `Enabled ${data.totp.enabledAt} — 6-digit codes at sign-in.` : 'Not set up.'}
					</span>
				</div>
				<Switch
					aria-label="Authenticator app"
					isSelected={data.totp.enabled}
					onChange={(next) => {
						if (!next) {
							// flagged accounts (staff, moderation) can't turn 2FA off (8e)
							panel.openFlow(data.totp.requiredBy ? { kind: 'totp-locked' } : { kind: 'totp-off-warning' });
						}
					}}
				/>
			</SettingsCard>

			<SettingsCard className="flex items-center gap-3">
				<span className="bg-bg border-line text-muted grid size-8.5 shrink-0 place-items-center rounded-full border">
					<LifeBuoyIcon className="size-4" />
				</span>
				<div className="min-w-0 flex-1">
					<b className="block text-[13.5px] font-bold">Recovery codes</b>
					<span className="text-muted text-xs">
						{data.recoveryCodes.left} of {data.recoveryCodes.total} left. Each signs you in once if everything else
						fails. Regenerating requires a quick verification.
					</span>
				</div>
				<Button onPress={() => panel.openFlow({ kind: 'regenerate-codes' })} size="sm" variant="secondary">
					<RefreshIcon className="size-3.25" />
					Regenerate
				</Button>
			</SettingsCard>
		</div>
	);
}

export function EmailPrivacyPage() {
	const panel = useAccountPanel();
	const { data } = panel;
	const hasEmails = data.emails.length > 0;

	return (
		<div className="grid gap-4">
			<SettingsCard>
				<SettingsCardHeader
					action={
						<Button size="sm">
							<PlusIcon className="size-3.25" />
							{hasEmails ? 'Add email' : 'Add an email'}
						</Button>
					}
					title="Email addresses"
				/>
				{hasEmails ? (
					<>
						{data.emails.map((email) => (
							<SettingsRow
								actions={
									email.isPrimary ? (
										<Button
											onPress={() => panel.openFlow({ kind: 'change-email', email })}
											size="sm"
											variant="secondary"
										>
											Change…
										</Button>
									) : email.verified ? (
										<>
											<Button
												onPress={() => panel.act({ type: 'email-make-primary', id: email.id })}
												size="sm"
												variant="secondary"
											>
												Make primary
											</Button>
											<button
												className="text-muted hover:text-danger cursor-pointer border-0 bg-transparent text-[12.5px] font-semibold"
												onClick={() => panel.act({ type: 'email-remove', id: email.id })}
												type="button"
											>
												Remove
											</button>
										</>
									) : (
										<>
											<Button size="sm" variant="secondary">
												Resend
											</Button>
											<button
												className="text-muted hover:text-danger cursor-pointer border-0 bg-transparent text-[12.5px] font-semibold"
												onClick={() => panel.act({ type: 'email-remove', id: email.id })}
												type="button"
											>
												Remove
											</button>
										</>
									)
								}
								icon={<MailIcon className="size-4" />}
								iconClassName={email.verified ? undefined : 'border-dashed bg-transparent'}
								key={email.id}
								meta={
									email.verified ? (
										<span className="text-success inline-flex items-center gap-1.25">
											<CheckIcon className="size-[11px]" />
											Verified · {email.meta}
										</span>
									) : (
										<span className="text-warning inline-flex items-center gap-1.25">
											<ClockIcon className="size-[11px]" />
											Unverified · {email.meta}
										</span>
									)
								}
								title={
									<>
										<b className="text-[13.5px] font-bold">{email.address}</b>
										{email.isPrimary ? <Badge variant="accent">Primary</Badge> : null}
									</>
								}
							/>
						))}
						<p className="text-muted mt-1.5 mb-0 text-[11.5px]">
							Security alerts go to every verified address; everything else goes to your primary.{' '}
							{data.socialAccounts.length > 0 ? (
								<>
									You can remove them all because {PROVIDER_NAMES[data.socialAccounts[0]!.provider]} is linked as
									another way in — with none left: no notifications and no recovery.{' '}
								</>
							) : null}
							Adding or changing one needs a 2FA check plus a confirmation code sent to that address.
						</p>
					</>
				) : (
					<>
						<SettingsRow
							icon={<MailIcon className="size-4" />}
							iconClassName="border-dashed bg-transparent"
							meta="You chose not to store one when you signed up — you can add as many as you like."
							title={<b className="text-[13.5px] font-bold">No emails on file</b>}
							withDivider={false}
						/>
						<NoticeBox className="mt-2" icon={<AlertTriangleIcon className="text-danger" />} tone="danger">
							<b className="text-text font-bold">Right now this account can’t be recovered.</b>
							<br />
							<span className="text-muted">
								No security or standing notifications, and if you lose access to Discord — your only sign-in method —
								your account is gone. Adding an email fixes both.
							</span>
						</NoticeBox>
						<p className="text-muted mt-2.5 mb-0 text-[11.5px]">
							Adding one sends a confirmation code to the new address — nothing is stored until it’s confirmed.
						</p>
					</>
				)}
			</SettingsCard>

			<SettingsCard className={hasEmails ? undefined : 'opacity-50'}>
				<SettingsCardHeader title="What we email you" />
				{hasEmails ? (
					<>
						<SettingsRow
							actions={
								<span className="border-line bg-bg text-muted inline-flex items-center gap-1.25 rounded-full border px-2.25 py-1 text-[10px] font-extrabold tracking-wide">
									<PasskeyIcon className="size-2.5" />
									ALWAYS ON
								</span>
							}
							meta="Sign-in alerts, account recovery, replies to your support tickets."
							title="Security, recovery & support"
						/>
						{data.emailNotifications.map((toggle) => (
							<SettingsRow
								actions={
									<Switch
										aria-label={toggle.label}
										isSelected={toggle.enabled}
										onChange={(enabled) =>
											panel.act({ type: 'toggle', group: 'emailNotifications', id: toggle.id, enabled })
										}
									/>
								}
								key={toggle.id}
								meta={toggle.description}
								title={toggle.label}
							/>
						))}
					</>
				) : (
					<p className="text-muted m-0 text-xs">Available once an email is on file.</p>
				)}
			</SettingsCard>

			<SettingsCard>
				<SettingsCardHeader title="Privacy" />
				{data.privacy.map((toggle) => (
					<SettingsRow
						actions={
							<Switch
								aria-label={toggle.label}
								isSelected={toggle.enabled}
								onChange={(enabled) => panel.act({ type: 'toggle', group: 'privacy', id: toggle.id, enabled })}
							/>
						}
						key={toggle.id}
						meta={toggle.description}
						title={toggle.label}
					/>
				))}
			</SettingsCard>
		</div>
	);
}

export function DataPage() {
	const panel = useAccountPanel();
	const { data } = panel;
	const { archive } = data;

	return (
		<div className="grid gap-4">
			<SettingsCard>
				<h4 className="m-0 mb-0.5 text-[13.5px] font-bold">Your data archive</h4>
				<p className="text-muted mt-0 mb-1.5 text-[12.5px]">
					Everything you’ve posted plus your account data, packaged as a zip. One request every 30 days.
				</p>
				<div className="border-line flex items-center gap-3 border-t py-2.75">
					{archive.status === 'idle' ? (
						<>
							<span className="text-muted w-[70px] shrink-0 text-[10px] font-extrabold tracking-wide">IDLE</span>
							<span className="text-muted flex-1 text-[13px]">No archive requested.</span>
							<Button onPress={() => panel.act({ type: 'archive-request' })} size="sm" variant="secondary">
								Request archive
							</Button>
						</>
					) : null}
					{archive.status === 'preparing' ? (
						<>
							<span className="text-warning w-[70px] shrink-0 text-[10px] font-extrabold tracking-wide">PREPARING</span>
							<span className="flex-1 text-[13px]">
								<span className="bg-warning mr-2 inline-block size-1.75 rounded-full" />
								Preparing your archive — we’ll notify you when it’s ready.{' '}
								<span className="text-muted">Requested {archive.requestedAgo}.</span>
							</span>
							<Button isDisabled size="sm" variant="secondary">
								Preparing…
							</Button>
						</>
					) : null}
					{archive.status === 'ready' ? (
						<>
							<span className="text-success w-[70px] shrink-0 text-[10px] font-extrabold tracking-wide">READY</span>
							<span className="flex-1 text-[13px]">
								Your archive is ready.{' '}
								<span className="text-muted">
									{archive.sizeLabel} · expires {archive.expiresAt}.
								</span>
							</span>
							<Button onPress={() => panel.act({ type: 'archive-download' })} size="sm">
								<DownloadIcon className="size-3.25" />
								Download
							</Button>
						</>
					) : null}
					{archive.status === 'cooldown' ? (
						<>
							<span className="text-muted w-[70px] shrink-0 text-[10px] font-extrabold tracking-wide">COOLDOWN</span>
							<span className="text-muted flex-1 text-[13px]">
								You requested an archive on {archive.requestedAt} — the next one unlocks {archive.unlocksAt}.
							</span>
							<Button isDisabled size="sm" variant="secondary">
								<ClockIcon className="size-3" />
								{archive.unlocksIn ?? 'Locked'}
							</Button>
						</>
					) : null}
				</div>
			</SettingsCard>

			<SettingsCard tone="danger">
				<h4 className="text-danger m-0 mb-2 text-[13.5px] font-bold">Danger zone</h4>
				<div className="flex items-center gap-3 py-2">
					<div className="min-w-0 flex-1">
						<b className="block text-[13px] font-semibold">Disable account</b>
						<span className="text-muted text-xs">
							Hides your profile and signs you out everywhere. Sign back in any time to re-enable.
						</span>
					</div>
					<RACButton
						className="border-danger/40 text-danger shrink-0 cursor-pointer rounded-full border bg-transparent px-3.75 py-1.75 text-[12.5px] font-bold hover:bg-danger/8"
						onPress={() => panel.openFlow({ kind: 'disable-account' })}
					>
						Disable
					</RACButton>
				</div>
				<div className="border-line flex items-center gap-3 border-t py-2">
					<div className="min-w-0 flex-1">
						<b className="block text-[13px] font-semibold">Delete account</b>
						<span className="text-muted text-xs">
							Starts a 30-day grace period. Signing back in within those 30 days cancels the deletion. After that,
							everything is gone for good.
						</span>
					</div>
					<Button onPress={() => panel.openFlow({ kind: 'delete-account' })} size="sm" variant="destructive">
						Delete…
					</Button>
				</div>
			</SettingsCard>
		</div>
	);
}
