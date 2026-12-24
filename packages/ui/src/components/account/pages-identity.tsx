import { useId, useState } from 'react';
import type { ReactNode } from 'react';
import { Button as RACButton } from 'react-aria-components';

import { Avatar } from '../Avatar.js';
import { Button } from '../Button.js';
import {
	AlertTriangleIcon,
	CalendarIcon,
	ChevronDownIcon,
	ChevronUpIcon,
	LockIcon,
	PlusIcon,
	UndoIcon,
} from '../icons/glyphs.js';
import { Select, SelectItem } from '../Select.js';
import { useAccountPanel } from './context.js';
import { SettingsCard } from './primitives.js';
import { PROVIDER_NAMES, providerIcon, providerTint } from './provider-meta.js';
import type { BirthdayVisibility, SocialAccount, SocialProvider } from './types.js';

const LINKABLE_PROVIDERS: readonly SocialProvider[] = ['discord', 'x', 'google', 'apple'];

/** Identity — who you are to woof.ing: username, birthday, linked social accounts (11b / 11d). */
export function IdentityPage() {
	const panel = useAccountPanel();
	const { data } = panel;
	const { user } = data;
	// two dates from the data: when the next rename is allowed, and until when the old name is reserved
	const { previousUsername, renameUnlocksAt } = user;
	const renameNoteId = useId();

	return (
		<div className="grid max-w-[600px] grid-cols-1 gap-4">
			<SettingsCard className="grid gap-3.5 py-4.5">
				<div className="min-w-0">
					<FieldLabel>Username</FieldLabel>
					<div className="flex items-center gap-2.25">
						<div className="border-line flex flex-1 items-center gap-1 rounded-[10px] border px-3 py-2.25 [background:color-mix(in_srgb,var(--surface)_55%,var(--bg))]">
							<span className="text-muted text-[13.5px]">@</span>
							<span className="flex-1 truncate text-[13.5px]">{user.username}</span>
							<LockIcon className="text-muted size-3.25 shrink-0" />
						</div>
						<RACButton
							className="border-danger/40 text-danger shrink-0 cursor-pointer rounded-full border bg-transparent px-3.75 py-2 text-[12.5px] font-bold hover:bg-danger/8 disabled:cursor-default disabled:opacity-50"
							aria-describedby={renameUnlocksAt ? renameNoteId : undefined}
							isDisabled={Boolean(renameUnlocksAt)}
							onPress={() => panel.openFlow({ kind: 'change-username' })}
						>
							<span className="max-sm:hidden">Change username…</span>
							<span className="sm:hidden">Change…</span>
						</RACButton>
					</div>
					<p className="text-muted mt-1.5 px-0.5 text-[11.5px]" id={renameNoteId}>
						{renameUnlocksAt ? (
							<>
								You can change it again from <b className="text-text font-semibold">{renameUnlocksAt}</b>. One rename
								every 90 days.
							</>
						) : (
							<>
								<span className="max-sm:hidden">
									One rename every 90 days. Changing it asks for your new name, a confirmation of what a rename means,
									then a 2FA check.
								</span>
								<span className="sm:hidden">One rename every 90 days.</span>
							</>
						)}
					</p>
					{previousUsername ? (
						<div className="border-line bg-surface mt-2.5 flex items-center gap-2.75 rounded-xl border px-3.5 py-3 max-sm:flex-wrap">
							<span className="bg-bg border-line text-muted grid size-8 shrink-0 place-items-center rounded-full border">
								<UndoIcon className="size-[15px]" />
							</span>
							<div className="min-w-0 flex-1 [overflow-wrap:anywhere] max-sm:basis-44">
								<b className="block text-[13px] font-semibold">
									You can revert your rename until {previousUsername.claimableAt}
								</b>
								<span className="text-muted text-[11.5px]">
									@{previousUsername.name} is locked and redirects here. You can take it back until{' '}
									<b className="text-text font-semibold">{previousUsername.claimableAt}</b> — after that it’s up for
									grabs.
								</span>
							</div>
							<Button
								className="max-w-1/2 min-w-0 max-sm:max-w-full"
								onPress={() => panel.openFlow({ kind: 'revert-username' })}
								size="sm"
								variant="secondary"
							>
								<span className="truncate">Go back to @{previousUsername.name}…</span>
							</Button>
						</div>
					) : null}
				</div>

				<div>
					<FieldLabel>Birthday</FieldLabel>
					<div className="flex items-center gap-2.25">
						<div className="border-line bg-bg flex flex-1 items-center gap-2 rounded-[10px] border px-3 py-2.25">
							<CalendarIcon className="text-muted size-3.5" />
							<span className="flex-1 text-[13.5px]">{user.birthday}</span>
						</div>
						<Select
							aria-label="Birthday on profile"
							className="min-w-[150px] max-sm:min-w-[118px]"
							onSelectionChange={(key) =>
								panel.act({ type: 'profile-save', patch: { birthdayVisibility: key as BirthdayVisibility } })
							}
							selectedKey={user.birthdayVisibility}
						>
							<SelectItem id="age">Age only</SelectItem>
							<SelectItem id="date">Birthday, no year</SelectItem>
							<SelectItem id="hidden">Hidden</SelectItem>
						</Select>
					</div>
					<p className="text-muted mt-1.5 px-0.5 text-[11.5px]">
						“Age only” shows “25” · “Birthday, no year” shows “July 4”
						<span className="max-sm:hidden"> — never the year</span>.
					</p>
				</div>
			</SettingsCard>

			<SettingsCard>
				<h4 className="m-0 text-[13.5px] font-bold">Social accounts</h4>
				<p className="text-muted mt-0.5 mb-2 text-[11.5px]">
					Every account you link is also a way to sign in — and you can link more than one per platform.
				</p>
				<SocialAccountsList />
			</SettingsCard>
		</div>
	);
}

/** Grouped-per-provider linked accounts with expand/collapse (11b). */
function SocialAccountsList() {
	const panel = useAccountPanel();
	const { data } = panel;
	const grouped = new Map<SocialProvider, SocialAccount[]>();
	for (const account of data.socialAccounts) {
		grouped.set(account.provider, [...(grouped.get(account.provider) ?? []), account]);
	}

	// providers with linked accounts start expanded
	const [collapsed, setCollapsed] = useState<ReadonlySet<SocialProvider>>(new Set());

	return (
		<div className="grid gap-2">
			{LINKABLE_PROVIDERS.filter((provider) => grouped.has(provider)).map((provider) => {
				const accounts = grouped.get(provider)!;
				const isOpen = !collapsed.has(provider);
				return (
					<div className="border-line bg-bg overflow-hidden rounded-xl border" key={provider}>
						<button
							aria-expanded={isOpen}
							className="flex w-full cursor-pointer items-center gap-2.75 border-0 bg-transparent px-3.5 py-2.5 text-left"
							onClick={() =>
								setCollapsed((previous) => {
									const next = new Set(previous);
									if (next.has(provider)) {
										next.delete(provider);
									} else {
										next.add(provider);
									}

									return next;
								})
							}
							type="button"
						>
							<span className={`grid size-7.5 shrink-0 place-items-center ${providerTint(provider)} [&_svg]:size-4`}>
								{providerIcon(provider)}
							</span>
							<b className="flex-1 text-[13px] font-semibold">{PROVIDER_NAMES[provider]}</b>
							<span className="text-muted text-[11px]">{accounts.length} linked</span>
							{isOpen ? (
								<ChevronUpIcon className="text-muted size-3.5" />
							) : (
								<ChevronDownIcon className="text-muted size-3.5" />
							)}
						</button>
						{isOpen ? (
							<div className="border-line grid gap-2.25 border-t px-3.5 py-2.5">
								{accounts.map((account) => (
									<div className="flex items-center gap-2 max-sm:flex-wrap" key={account.id}>
										<Avatar name={account.account} size="sm" />
										<b className="min-w-0 flex-1 truncate text-[12.5px] font-semibold">{account.account}</b>
										<Select
											aria-label={`${PROVIDER_NAMES[account.provider]} · ${account.account} on profile`}
											className="w-[104px] shrink-0"
											onSelectionChange={(key) =>
												panel.act({ type: 'social-visibility', id: account.id, shown: key === 'shown' })
											}
											selectedKey={account.shownOnProfile ? 'shown' : 'hidden'}
										>
											<SelectItem id="shown">Shown</SelectItem>
											<SelectItem id="hidden">Hidden</SelectItem>
										</Select>
										<RACButton
											className="border-line text-muted shrink-0 cursor-pointer rounded-full border bg-transparent px-3.5 py-1.25 text-[12.5px] font-semibold disabled:cursor-default disabled:opacity-45"
											isDisabled={account.isOnlySignIn}
											onPress={() => panel.act({ type: 'social-unlink', id: account.id })}
										>
											Unlink
										</RACButton>
									</div>
								))}
								{accounts.some((account) => account.isOnlySignIn) ? (
									<div className="flex items-start gap-2.25 rounded-[10px] border px-3 py-2.25 [border-color:color-mix(in_srgb,var(--warning)_40%,var(--line))] [background:color-mix(in_srgb,var(--warning)_9%,transparent)]">
										<AlertTriangleIcon className="text-warning mt-px size-3.5 shrink-0" />
										<span className="text-muted text-[11.5px] leading-normal">
											<b className="text-text font-bold">Your only sign-in method.</b> Link another account or add an
											email before unlinking.
										</span>
									</div>
								) : null}
								<div>
									<RACButton
										className="border-line text-muted hover:text-text inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-dashed bg-transparent px-3 py-1.25 text-xs font-semibold transition-colors"
										onPress={() => panel.act({ type: 'social-link', provider })}
									>
										<PlusIcon className="size-3" />
										Link another {PROVIDER_NAMES[provider]} account
									</RACButton>
								</div>
							</div>
						) : null}
					</div>
				);
			})}

			{LINKABLE_PROVIDERS.filter((provider) => !grouped.has(provider) && provider !== 'apple').map((provider) => (
				<div className="border-line bg-bg flex items-center gap-2.75 rounded-xl border px-3.5 py-2.5" key={provider}>
					<span className={`grid size-7.5 shrink-0 place-items-center ${providerTint(provider)} [&_svg]:size-4`}>
						{providerIcon(provider)}
					</span>
					<b className="min-w-0 flex-1 truncate text-[13px] font-semibold">
						{PROVIDER_NAMES[provider]} <span className="text-muted font-medium">· not linked</span>
					</b>
					<RACButton
						className="border-line text-text shrink-0 cursor-pointer rounded-full border bg-transparent px-3.5 py-1.25 text-[12.5px] font-semibold hover:bg-text/5"
						onPress={() => panel.act({ type: 'social-link', provider })}
					>
						Link
					</RACButton>
					<ChevronDownIcon className="text-muted size-3.5" />
				</div>
			))}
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
