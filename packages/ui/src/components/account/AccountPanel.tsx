import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Button as RACButton } from 'react-aria-components';

import { cx } from '../../styles/cva.js';
import { Avatar } from '../Avatar.js';
import { Badge } from '../Badge.js';
import { Button } from '../Button.js';
import { CodeInput } from '../CodeInput.js';
import {
	AlertTriangleIcon,
	BanIcon,
	CheckIcon,
	ChevronLeftIcon,
	CloseIcon,
	CodeIcon,
	DatabaseIcon,
	FlagIcon,
	FlaskIcon,
	IdCardIcon,
	InfoIcon,
	LockIcon,
	MailIcon,
	SearchIcon,
	SignOutIcon,
	SunIcon,
	TrashIcon,
	UndoIcon,
	UserIcon,
	BellRingIcon,
} from '../icons/glyphs.js';
import { DialogIcon, Modal, ModalHeading } from '../Modal.js';
import { Popover } from '../Popover.js';
import { AccountPanelContext } from './context.js';
import type { AccountAction, AccountPanelHandlers, PanelFlow, UnsavedHandlers } from './context.js';
import {
	AddDomainDialog,
	AddProfileLinkDialog,
	ChangeUsernameDialog,
	ConfirmDialog,
	RecoveryCodesDialog,
	RenameMeaningDialog,
	StepUpDialog,
	SuccessDialog,
	SuspensionReasonDialog,
	TotpRequiredDialog,
	UnsavedBar,
	VerifyDomainDialog,
} from './modals.js';
import { AboutPage } from './pages-about.js';
import { IdentityPage } from './pages-identity.js';
import { AppearancePage, DeveloperPage, ExperimentsPage, NotificationsPage } from './pages-preferences.js';
import { ProfilePage, StandingPage } from './pages-profile.js';
import { DataPage, EmailPrivacyPage, SecurityPage } from './pages-security.js';
import type { AccountData, AccountPage, StepUpMethod } from './types.js';

type NavItem = {
	readonly badge?: ReactNode;
	readonly icon: ReactNode;
	readonly label: string;
	readonly page: AccountPage;
};
type NavSection = { readonly items: readonly NavItem[]; readonly label: string };

const NAV_SECTIONS: readonly NavSection[] = [
	{
		label: 'You',
		items: [
			{ page: 'profile', label: 'Profile', icon: <UserIcon className="size-[17px]" /> },
			{ page: 'standing', label: 'Standing', icon: <FlagIcon className="size-[17px]" /> },
		],
	},
	{
		label: 'Account',
		items: [
			{
				page: 'identity',
				label: 'Identity',
				icon: <IdCardIcon className="size-[17px]" />,
				badge: (
					<span className="text-accent-text bg-accent/22 ml-auto rounded-full px-1.75 py-0.5 text-[9px] font-extrabold tracking-wide uppercase">
						New
					</span>
				),
			},
			{ page: 'security', label: 'Security', icon: <LockIcon className="size-[17px]" /> },
			{ page: 'email-privacy', label: 'Email & privacy', icon: <MailIcon className="size-[17px]" /> },
			{ page: 'data', label: 'Data', icon: <DatabaseIcon className="size-[17px]" /> },
		],
	},
	{
		label: 'Preferences',
		items: [
			{ page: 'notifications', label: 'Notifications', icon: <BellRingIcon className="size-[17px]" /> },
			{ page: 'appearance', label: 'Appearance', icon: <SunIcon className="size-[17px]" /> },
			{ page: 'developer', label: 'Developer', icon: <CodeIcon className="size-[17px]" /> },
		],
	},
];

/** Settings the sidebar search can jump to, beyond the pages themselves. */
const SEARCH_EXTRAS: readonly { readonly label: string; readonly page: AccountPage; readonly section: string }[] = [
	{ label: 'Passkeys & security keys', page: 'security', section: 'Security' },
	{ label: 'Sessions', page: 'security', section: 'Security' },
	{ label: 'Authenticator app (TOTP)', page: 'security', section: 'Security' },
	{ label: 'Recovery codes', page: 'security', section: 'Security' },
	{ label: 'Change username', page: 'identity', section: 'Identity' },
	{ label: 'Social accounts', page: 'identity', section: 'Identity' },
	{ label: 'Birthday', page: 'identity', section: 'Identity' },
	{ label: 'Custom domains', page: 'profile', section: 'Profile' },
	{ label: 'Ko-fi · profile link', page: 'profile', section: 'Profile' },
	{ label: 'PayPal · profile link', page: 'profile', section: 'Profile' },
	{ label: 'Patreon · profile link', page: 'profile', section: 'Profile' },
	{ label: 'Email addresses', page: 'email-privacy', section: 'Email & privacy' },
	{ label: 'Usage analytics', page: 'email-privacy', section: 'Email & privacy' },
	{ label: 'Data archive', page: 'data', section: 'Data' },
	{ label: 'Delete account', page: 'data', section: 'Data' },
	{ label: 'Theme', page: 'appearance', section: 'Appearance' },
	{ label: 'Language', page: 'appearance', section: 'Appearance' },
	{ label: 'Time format', page: 'appearance', section: 'Appearance' },
	{ label: 'Developer mode', page: 'developer', section: 'Developer' },
	{ label: 'Artists you follow', page: 'notifications', section: 'Notifications' },
	{ label: 'Version & changelog', page: 'about', section: 'About' },
];

/** Case-insensitive subsequence match returning the matched indexes (for highlighting). */
function fuzzyMatch(query: string, target: string): number[] | null {
	const lowerTarget = target.toLowerCase();
	const lowerQuery = query.toLowerCase();
	const matched: number[] = [];
	let index = 0;
	for (const char of lowerQuery) {
		if (char === ' ') {
			continue;
		}

		const found = lowerTarget.indexOf(char, index);
		if (found === -1) {
			return null;
		}

		matched.push(found);
		index = found + 1;
	}

	return matched;
}

function Highlighted({ indexes, text }: { readonly indexes: readonly number[]; readonly text: string }) {
	const set = new Set(indexes);
	return (
		<>
			{text.split('').map((char, index) =>
				set.has(index) ? (
					<b className="text-accent-text font-bold" key={index}>
						{char}
					</b>
				) : (
					char
				),
			)}
		</>
	);
}

/** "mara@fluff.art" → "m•••@fluff.art" — the masked address shown on email-code rows. */
function maskEmail(address: string) {
	const at = address.indexOf('@');
	if (at < 1) {
		return address;
	}

	return `${address[0]}•••${address.slice(at)}`;
}

export type AccountPanelProps = {
	readonly className?: string;
	readonly data: AccountData;
	readonly handlers: AccountPanelHandlers;
	readonly initialPage?: AccountPage;
	onClose?(): void;
};

const PAGES: Record<AccountPage, () => ReactNode> = {
	profile: () => <ProfilePage />,
	standing: () => <StandingPage />,
	identity: () => <IdentityPage />,
	security: () => <SecurityPage />,
	'email-privacy': () => <EmailPrivacyPage />,
	data: () => <DataPage />,
	notifications: () => <NotificationsPage />,
	appearance: () => <AppearancePage />,
	developer: () => <DeveloperPage />,
	experiments: () => <ExperimentsPage />,
	about: () => <AboutPage />,
};

const PAGE_HEADERS: Record<AccountPage, { readonly meta?: ReactNode; readonly title: string }> = {
	profile: { title: 'Profile' },
	standing: { title: 'Standing' },
	identity: { title: 'Identity' },
	security: { title: 'Security' },
	'email-privacy': { title: 'Email & privacy' },
	data: { title: 'Data' },
	notifications: { title: 'Notifications' },
	appearance: { title: 'Appearance' },
	developer: { title: 'Developer' },
	experiments: { title: 'Experiments', meta: <Badge variant="staff">Staff only</Badge> },
	about: { title: 'About' },
};

const FALLBACK_CODES = [
	'k7qm-x2df',
	'9hw3-tt41',
	'cur8-pd2n',
	'5mzq-vv0k',
	'jr4x-83fe',
	'n2ka-yq77',
	'0fhd-mm3s',
	'wp6b-5rcx',
	'e9tv-kk28',
	'q3ns-7z1d',
];

/**
 * What the hold on the old name and the cooldown mean, right after a rename. `data` may still be
 * the snapshot from before the rename, so dates are used only when they belong to this rename.
 */
function renameSavedBody(user: AccountData['user'], from: string) {
	const held = user.previousUsername?.name === from ? user.previousUsername : undefined;
	const hold = held ? `until ${held.claimableAt}` : 'for 90 days';
	const next = held && user.renameUnlocksAt ? `from ${user.renameUnlocksAt}` : 'in 30 days';
	return `@${from} stays yours ${hold}: you can go back to it, and nobody else can take it. You can rename again ${next}.`;
}

/**
 * The account app-in-an-app: sidebar + content pane. Accent-agnostic — it inherits
 * whatever --accent the host scope sets. Render it inside your own overlay. Below `md`
 * it becomes a full-height drill-in: the sidebar is the root list, pages push over it
 * with a back arrow in the header (11d).
 */
export function AccountPanel(props: AccountPanelProps) {
	const { className, data, handlers, initialPage } = props;
	const [page, setPage] = useState<AccountPage>(initialPage ?? 'profile');
	// on phones the nav is the root screen; an initialPage means the host wants that page up front
	const [mobileView, setMobileView] = useState<'nav' | 'page'>(initialPage ? 'page' : 'nav');
	const [flow, setFlow] = useState<PanelFlow | null>(null);
	const [search, setSearch] = useState('');
	const [unsaved, setUnsaved] = useState<UnsavedHandlers | null>(null);
	const [barAttention, setBarAttention] = useState(false);
	const [isShaking, setIsShaking] = useState(false);
	// the bar stays mounted while it animates out; keep the last handlers for that window
	const [barState, setBarState] = useState<'closed' | 'exiting' | 'open'>('closed');
	const lastUnsavedRef = useRef<UnsavedHandlers | null>(null);
	const searchBoxRef = useRef<HTMLDivElement>(null);
	if (unsaved) {
		lastUnsavedRef.current = unsaved;
	}

	useEffect(() => {
		if (unsaved) {
			setBarState('open');
		} else {
			setBarState((state) => (state === 'open' ? 'exiting' : state));
		}
	}, [unsaved]);

	// navigating away with pending edits is blocked: the panel shakes and the bar turns red
	const blockOnUnsaved = () => {
		if (unsaved) {
			setBarAttention(true);
			setIsShaking(true);
			return true;
		}

		return false;
	};

	const guardedNavigate = (next: AccountPage) => {
		if (blockOnUnsaved()) {
			return;
		}

		setPage(next);
		setMobileView('page');
	};

	const stepUpOptions = (exclude?: StepUpMethod): readonly StepUpMethod[] => {
		const options: StepUpMethod[] = [];
		if (data.passkeys.length > 0) {
			options.push('passkey');
		}

		if (data.totp.enabled) {
			options.push('totp');
		}

		if (data.emails.some((email) => email.verified)) {
			options.push('email');
		}

		return options.filter((option) => option !== exclude);
	};

	const context = useMemo(
		() => ({
			act: (action: AccountAction) => handlers.act(action),
			data,
			navigate: guardedNavigate,
			openFlow: (next: PanelFlow) => setFlow(next),
			registerUnsaved: (state: UnsavedHandlers | null) => {
				setUnsaved(state);
				if (!state) {
					setBarAttention(false);
				}
			},
			stepUpOptions,
		}),
		// eslint-disable-next-line react-hooks/exhaustive-deps -- guardedNavigate/stepUpOptions derive from data + unsaved
		[data, handlers, unsaved],
	);

	const searchResults = search.trim()
		? [
				...NAV_SECTIONS.flatMap((section) => section.items).map((item) => ({
					label: item.label,
					page: item.page,
					section: 'Page',
				})),
				{ label: 'About', page: 'about' as AccountPage, section: 'Page' },
				...(data.user.isStaff ? [{ label: 'Experiments', page: 'experiments' as AccountPage, section: 'Page' }] : []),
				...SEARCH_EXTRAS,
			]
				.map((entry) => ({ entry, match: fuzzyMatch(search.trim(), entry.label) }))
				.filter((result): result is { entry: (typeof SEARCH_EXTRAS)[number]; match: number[] } => result.match !== null)
				.sort((a, b) => a.match[0]! - b.match[0]! || a.match.length - b.match.length)
				.slice(0, 6)
		: [];

	function navLink(item: NavItem, isStaffSection = false) {
		const isActive = page === item.page;
		return (
			<button
				className={cx(
					'flex w-full cursor-pointer items-center gap-2.5 rounded-[10px] border-0 px-2.75 py-2 text-left text-[13.5px] transition-colors max-md:py-2.5',
					isActive
						? 'bg-accent/16 text-accent-text font-semibold'
						: isStaffSection
							? 'text-accent-text bg-transparent font-semibold [--accent:var(--accent-moderation)] hover:bg-accent/18'
							: 'text-muted hover:text-text bg-transparent font-semibold hover:bg-text/5',
				)}
				key={item.page}
				onClick={() => {
					guardedNavigate(item.page);
					setSearch('');
				}}
				type="button"
			>
				{item.icon}
				{item.label}
				{item.badge}
			</button>
		);
	}

	const closeButton = props.onClose ? (
		<div className="grid justify-items-center gap-0.75">
			<RACButton
				aria-label="Close account settings"
				className="border-line text-muted hover:text-text grid size-8.5 cursor-pointer place-items-center rounded-full border bg-transparent transition-colors max-md:size-8"
				onPress={() => props.onClose?.()}
			>
				<CloseIcon className="size-4" />
			</RACButton>
			<span className="text-muted text-[9.5px] font-bold max-md:hidden">ESC</span>
		</div>
	) : null;

	return (
		<AccountPanelContext.Provider value={context}>
			<div
				className={cx(
					'bg-surface border-line grid w-full max-w-[1040px] overflow-hidden rounded-2xl border shadow-[0_40px_90px_rgba(0,0,0,0.55)] md:h-[88dvh] md:max-h-[960px] md:min-h-[620px] md:grid-cols-[236px_1fr]',
					'max-md:h-dvh max-md:max-w-none max-md:grid-cols-1 max-md:rounded-none max-md:border-0',
					isShaking && 'animate-shake',
					className,
				)}
				onAnimationEnd={() => setIsShaking(false)}
			>
				<nav
					className={cx(
						'border-line flex min-h-0 flex-col gap-0.75 overflow-y-auto border-r p-3 [background:color-mix(in_srgb,var(--bg)_55%,var(--surface))]',
						'max-md:border-r-0 max-md:pb-safe',
						mobileView === 'page' && 'max-md:hidden',
					)}
				>
					<div className="border-line mb-1.5 -mx-3 -mt-3 flex items-center gap-2 border-b px-3.5 pt-3.5 pb-2.5 md:hidden">
						<b className="flex-1 text-[15.5px] font-extrabold">Account</b>
						{closeButton}
					</div>
					<div className="mb-1">
						<div
							className="border-line bg-bg text-muted flex h-8.5 items-center gap-2 rounded-full border px-3 text-[12.5px] focus-within:border-accent/55"
							ref={searchBoxRef}
						>
							<SearchIcon className="size-3.5 shrink-0" />
							<input
								aria-label="Search settings"
								className="text-text placeholder-muted min-w-0 flex-1 border-0 bg-transparent text-[12.5px] outline-none"
								onChange={(event) => setSearch(event.currentTarget.value)}
								onKeyDown={(event) => {
									if (event.key === 'Escape' && search) {
										event.stopPropagation();
										setSearch('');
									} else if (event.key === 'Enter' && searchResults[0]) {
										guardedNavigate(searchResults[0].entry.page);
										setSearch('');
									}
								}}
								placeholder="Search settings"
								value={search}
							/>
						</div>
						{/* portaled so the sidebar's own scroll container can't clip it */}
						<Popover
							className="w-60 p-1.5"
							isNonModal
							isOpen={searchResults.length > 0}
							offset={8}
							onOpenChange={(open) => {
								if (!open) {
									setSearch('');
								}
							}}
							placement="bottom start"
							triggerRef={searchBoxRef}
						>
							<div className="grid gap-0.5">
								{searchResults.map(({ entry, match }, index) => (
									<button
										className={cx(
											'flex w-full min-w-0 cursor-pointer items-center gap-2 overflow-hidden rounded-[9px] border-0 px-2.5 py-2 text-left',
											index === 0 ? 'bg-accent/12' : 'bg-transparent hover:bg-text/5',
										)}
										key={`${entry.page}-${entry.label}`}
										onClick={() => {
											guardedNavigate(entry.page);
											setSearch('');
										}}
										type="button"
									>
										<span className="text-text min-w-0 flex-1 truncate text-left text-[13px] font-semibold">
											<Highlighted indexes={match} text={entry.label} />
										</span>
										<span className="text-muted shrink-0 text-[10.5px] whitespace-nowrap">{entry.section}</span>
									</button>
								))}
							</div>
						</Popover>
					</div>

					{NAV_SECTIONS.map((section) => (
						<div className="contents" key={section.label}>
							<span className="text-muted mx-3 mt-2 mb-0.5 text-[9.5px] font-extrabold tracking-wider uppercase">
								{section.label}
							</span>
							{section.items.map((item) => navLink(item))}
						</div>
					))}

					{data.user.isStaff ? (
						<div className="mt-2.5 rounded-xl border border-dashed p-1.75 [border-color:color-mix(in_srgb,var(--accent-moderation)_60%,transparent)] [background:color-mix(in_srgb,var(--accent-moderation)_11%,transparent)]">
							<div className="text-accent-text mx-1.5 mb-0.75 text-[9.5px] font-extrabold tracking-wider [--accent:var(--accent-moderation)]">
								STAFF ONLY
							</div>
							{navLink(
								{ page: 'experiments', label: 'Experiments', icon: <FlaskIcon className="size-[17px]" /> },
								true,
							)}
						</div>
					) : null}

					<div className="min-h-3 flex-1" />
					{navLink({ page: 'about', label: 'About', icon: <InfoIcon className="size-[17px]" /> })}
					<RACButton
						className="border-danger/38 text-danger mt-1.5 flex h-9.5 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border text-[13px] font-bold [background:color-mix(in_srgb,var(--danger)_7%,transparent)] transition-colors hover:[background:color-mix(in_srgb,var(--danger)_14%,transparent)] max-md:h-11"
						onPress={() => setFlow({ kind: 'logout' })}
					>
						<SignOutIcon className="size-[15px]" />
						Log out
					</RACButton>
				</nav>

				<div className={cx('relative flex min-h-0 flex-col md:h-full', mobileView === 'nav' && 'max-md:hidden')}>
					<header className="border-line flex items-center gap-2.5 border-b px-6 pt-5 pb-4 max-md:gap-2 max-md:px-3.5 max-md:pt-3.5 max-md:pb-2.5 md:px-7">
						<RACButton
							aria-label="Back to settings list"
							className="text-muted hover:text-text -ml-1.5 grid size-8 cursor-pointer place-items-center rounded-full border-0 bg-transparent transition-colors md:hidden"
							onPress={() => {
								if (!blockOnUnsaved()) {
									setMobileView('nav');
								}
							}}
						>
							<ChevronLeftIcon className="size-[17px]" />
						</RACButton>
						<h3 className="m-0 text-[17px] font-extrabold max-md:text-[15.5px]">{PAGE_HEADERS[page].title}</h3>
						{PAGE_HEADERS[page].meta}
						<span className="flex-1" />
						{closeButton}
					</header>
					<div className="min-h-0 flex-1 overflow-y-auto p-6 pb-8 max-md:px-3.5 max-md:pt-4 max-md:pb-safe md:p-7">
						{PAGES[page]()}
					</div>
					{barState === 'closed' ? null : (
						<UnsavedBar
							attention={barAttention}
							isExiting={barState === 'exiting'}
							onExited={() => setBarState('closed')}
							onReset={() => {
								lastUnsavedRef.current?.onReset();
								setBarAttention(false);
							}}
							onSave={() => {
								lastUnsavedRef.current?.onSave();
								setBarAttention(false);
							}}
						/>
					)}
				</div>
			</div>

			<PanelFlows
				data={data}
				flow={flow}
				handlers={handlers}
				navigate={guardedNavigate}
				setFlow={setFlow}
				stepUpOptions={stepUpOptions}
			/>
		</AccountPanelContext.Provider>
	);
}

function PanelFlows(props: {
	readonly data: AccountData;
	readonly flow: PanelFlow | null;
	readonly handlers: AccountPanelHandlers;
	navigate(page: AccountPage): void;
	setFlow(flow: PanelFlow | null): void;
	stepUpOptions(exclude?: StepUpMethod): readonly StepUpMethod[];
}) {
	const { data, flow, handlers } = props;
	const [changeEmailCode, setChangeEmailCode] = useState('');
	const close = () => props.setFlow(null);

	const primaryEmail =
		data.emails.find((email) => email.isPrimary && email.verified) ?? data.emails.find((email) => email.verified);
	const maskedEmail = primaryEmail ? maskEmail(primaryEmail.address) : undefined;

	const stepUp = (reason: ReactNode, subject: ReactNode, onVerified: () => void, options?: readonly StepUpMethod[]) =>
		props.setFlow({ kind: 'step-up', reason, subject, onVerified, options });

	if (!flow) {
		return null;
	}

	switch (flow.kind) {
		case 'step-up':
			return (
				<StepUpDialog
					isOpen
					maskedEmail={maskedEmail}
					onCancel={close}
					onVerify={() => flow.onVerified()}
					options={flow.options ?? props.stepUpOptions()}
					reason={flow.reason}
					subject={flow.subject}
				/>
			);

		case 'change-username':
			return (
				<ChangeUsernameDialog
					checkAvailability={(name) => handlers.checkUsernameAvailability?.(name) ?? true}
					currentUsername={data.user.username}
					isOpen
					onCancel={close}
					onContinue={(name) => props.setFlow({ kind: 'rename-meaning', name })}
				/>
			);

		case 'rename-meaning': {
			const renameReason = (
				<>
					Becoming <b className="text-text font-semibold">@{flow.name}</b> needs a quick check.
				</>
			);
			const renameSubject = (
				<>
					Becoming <b className="text-accent-text font-bold">@{flow.name}</b>
				</>
			);
			return (
				<RenameMeaningDialog
					currentUsername={data.user.username}
					isOpen
					newUsername={flow.name}
					onBack={() => props.setFlow({ kind: 'change-username' })}
					onContinue={() =>
						stepUp(renameReason, renameSubject, () => {
							handlers.act({ type: 'rename', name: flow.name });
							props.setFlow({ kind: 'rename-saved', name: flow.name, from: data.user.username });
						})
					}
				/>
			);
		}

		case 'rename-saved':
			return (
				<SuccessDialog
					body={renameSavedBody(data.user, flow.from)}
					isOpen
					onDone={close}
					title={`You’re @${flow.name} now`}
				/>
			);

		case 'revert-username': {
			const previous = data.user.previousUsername;
			if (!previous) {
				return null;
			}

			const revertReason = (
				<>
					Becoming <b className="text-text font-semibold">@{previous.name}</b> again needs a quick check.
				</>
			);
			const revertSubject = (
				<>
					Becoming <b className="text-accent-text font-bold">@{previous.name}</b>
				</>
			);
			return (
				<ConfirmDialog
					body={
						<>
							You’ll be <b className="text-text font-semibold">@{previous.name}</b> again right away, and{' '}
							<b className="text-text font-semibold">@{data.user.username}</b> is released immediately — anyone can
							claim it. Reverting doesn’t change when you can next rename.
						</>
					}
					confirmLabel={`Go back to @${previous.name}`}
					footnote="You’ll confirm with a passkey or code next."
					icon={<UndoIcon className="size-[18px]" />}
					isOpen
					onCancel={close}
					onConfirm={() =>
						stepUp(revertReason, revertSubject, () => {
							handlers.act({ type: 'revert-username' });
							close();
						})
					}
					title={`Go back to @${previous.name}?`}
				/>
			);
		}

		case 'add-link':
			return (
				<AddProfileLinkDialog
					isOpen
					kind={flow.link.kind}
					onAdd={(url) => {
						handlers.act({ type: 'link-add', kind: flow.link.kind, url });
						close();
					}}
					onCancel={close}
				/>
			);

		case 'add-domain':
			return (
				<AddDomainDialog
					isOpen
					onCancel={close}
					onContinue={(domain) => {
						handlers.act({ type: 'domain-add', domain });
						props.setFlow({
							kind: 'verify-domain',
							fromAdd: true,
							domain: { id: domain, domain, status: 'pending', method: 'dns' },
						});
					}}
				/>
			);

		case 'verify-domain': {
			// the host's snapshot may have gained the verification record since the flow opened
			const fresh =
				data.customDomains.find((entry) => entry.id === flow.domain.id || entry.domain === flow.domain.domain) ??
				flow.domain;
			return (
				<VerifyDomainDialog
					domain={fresh}
					isOpen
					onBack={flow.fromAdd ? () => props.setFlow({ kind: 'add-domain' }) : undefined}
					onCancel={close}
					onVerify={() => {
						handlers.act({ type: 'domain-verify', id: fresh.id });
						close();
					}}
				/>
			);
		}

		case 'suspension': {
			// re-resolve so an appeal flips the button to pending without reopening
			const opened = flow.target;
			const target =
				opened.type === 'domain'
					? {
							type: 'domain' as const,
							domain: data.customDomains.find((entry) => entry.id === opened.domain.id) ?? opened.domain,
						}
					: {
							type: 'link' as const,
							link: data.profileLinks.find((entry) => entry.id === opened.link.id) ?? opened.link,
						};
			return (
				<SuspensionReasonDialog
					isOpen
					onAppeal={() =>
						handlers.act(
							target.type === 'domain'
								? { type: 'appeal', target: 'domain', id: target.domain.id }
								: { type: 'appeal', target: 'link', id: target.link.id },
						)
					}
					onClose={close}
					onStanding={() => {
						close();
						props.navigate('standing');
					}}
					target={target}
				/>
			);
		}

		case 'totp-locked':
			return <TotpRequiredDialog isOpen onClose={close} requiredBy={data.totp.requiredBy ?? 'this account'} />;

		case 'totp-off-warning':
			return (
				<ConfirmDialog
					body="Sign-ins and sensitive changes will no longer ask for a 6-digit code. Your recovery codes stop working too, and step-up checks fall back to your passkey or email."
					cancelLabel="Keep it on"
					confirmLabel="Turn off…"
					footnote="You’ll confirm it’s you next."
					icon={<AlertTriangleIcon className="size-[19px]" />}
					iconTone="warning"
					isOpen
					onCancel={close}
					onConfirm={() => props.setFlow({ kind: 'totp-off-check' })}
					title="Turn off your authenticator?"
					tone="danger"
				/>
			);

		case 'totp-off-check': {
			// never the factor being removed — unless it's the only one left (8c)
			const options = props.stepUpOptions('totp');
			return (
				<StepUpDialog
					confirmLabel="Turn off"
					confirmTone="danger"
					isOpen
					maskedEmail={maskedEmail}
					onCancel={close}
					onVerify={() => {
						handlers.act({ type: 'totp-off' });
						close();
					}}
					options={options.length > 0 ? options : ['totp']}
					reason={
						options.length > 0
							? 'Turning off your authenticator needs a check that doesn’t use it.'
							: 'There’s no passkey or email on this account, so enter one last code from your authenticator.'
					}
				/>
			);
		}

		case 'regenerate-codes':
			return (
				<StepUpDialog
					isOpen
					maskedEmail={maskedEmail}
					onCancel={close}
					onVerify={() => {
						handlers.act({ type: 'regenerate-codes' });
						props.setFlow({ kind: 'recovery-codes', codes: handlers.generateRecoveryCodes?.() ?? FALLBACK_CODES });
					}}
					options={props.stepUpOptions()}
					reason="Regenerating your recovery codes needs a quick check."
					subject="New recovery codes"
				/>
			);

		case 'recovery-codes':
			return <RecoveryCodesDialog codes={flow.codes} isOpen onDone={close} />;

		case 'kill-session':
			return (
				<StepUpDialog
					isOpen
					maskedEmail={maskedEmail}
					onCancel={close}
					onVerify={() => {
						handlers.act({ type: 'kill-session', id: flow.kill.id });
						close();
					}}
					options={props.stepUpOptions()}
					reason={
						<>
							Signing out <b className="text-text font-semibold">{flow.kill.device}</b> needs a quick check.
						</>
					}
					subject={`Signing out ${flow.kill.device}`}
				/>
			);

		case 'sign-out-everywhere':
			return (
				<StepUpDialog
					isOpen
					maskedEmail={maskedEmail}
					onCancel={close}
					onVerify={() => {
						handlers.act({ type: 'sign-out-everywhere' });
						close();
					}}
					options={props.stepUpOptions()}
					reason="Signing out every other session needs a quick check."
					subject="Signing out everywhere"
				/>
			);

		case 'logout':
			return (
				<ConfirmDialog
					body={
						<>
							You’re signed in as <b className="text-text font-semibold">@{data.user.username}</b> on this device. Your
							passkey stays here — signing back in is one tap.
						</>
					}
					confirmLabel="Log out"
					icon={<SignOutIcon className="size-[18px]" />}
					iconTone="danger"
					isOpen
					onCancel={close}
					onConfirm={() => {
						handlers.act({ type: 'logout' });
						close();
					}}
					title="Log out of woof.ing?"
					tone="danger"
				/>
			);

		case 'unfollow':
			return (
				<Modal isOpen onOpenChange={(open) => !open && close()} size="sm">
					<div className="text-center">
						<Avatar className="mx-auto mb-2.5" name={flow.artist.displayName} size="lg" />
						<ModalHeading className="text-center">Unfollow {flow.artist.displayName}?</ModalHeading>
						<p className="text-muted mt-1 text-[12.5px]">
							No more notifications about their posts and auctions. Their work still shows up when you browse.
						</p>
						<div className="mt-4 flex gap-2">
							<Button className="max-sm:h-11 flex-1" onPress={close} variant="secondary">
								Cancel
							</Button>
							<Button
								className="max-sm:h-11 flex-1"
								onPress={() => {
									handlers.act({ type: 'unfollow', id: flow.artist.id });
									close();
								}}
								variant="destructive"
							>
								Unfollow
							</Button>
						</div>
					</div>
				</Modal>
			);

		case 'disable-account':
			return (
				<ConfirmDialog
					body="Hides your profile and signs you out everywhere. Sign back in any time to re-enable."
					confirmLabel="Disable account"
					icon={<BanIcon className="size-[18px]" />}
					iconTone="danger"
					isOpen
					onCancel={close}
					onConfirm={() =>
						stepUp('Disabling your account needs a quick check.', 'Disabling your account', () => {
							handlers.act({ type: 'disable-account' });
							close();
						})
					}
					title="Disable your account?"
					tone="danger"
				/>
			);

		case 'delete-account':
			return (
				<ConfirmDialog
					body="Starts a 30-day grace period. Signing back in within those 30 days cancels the deletion. After that, everything is gone for good."
					confirmLabel="Delete…"
					icon={<TrashIcon className="size-[18px]" />}
					iconTone="danger"
					isOpen
					onCancel={close}
					onConfirm={() =>
						stepUp('Deleting your account needs a quick check.', 'Deleting your account', () => {
							handlers.act({ type: 'delete-account' });
							close();
						})
					}
					title="Delete your account?"
					tone="danger"
				/>
			);

		case 'change-email':
			return (
				<Modal isOpen onOpenChange={(open) => !open && close()} size="md">
					<div className="mb-3 flex items-center justify-center gap-2 text-[11px] font-bold">
						<span className="text-success inline-flex items-center gap-1.25">
							<CheckIcon className="size-3" />
							It’s you
						</span>
						<span className="bg-line h-0.5 w-5.5" />
						<span className="text-accent-text">Confirm new email</span>
					</div>
					<DialogIcon>
						<MailIcon />
					</DialogIcon>
					<ModalHeading className="text-center">Confirm your new email</ModalHeading>
					<p className="text-muted mt-1 mb-3.5 text-center text-[12.5px]">
						We sent an 8-character code to <b className="text-text font-semibold">{flow.email.address}</b>. Your current
						address keeps working until this is confirmed.
					</p>
					<CodeInput
						aria-label="Confirmation code"
						autoFocus
						format="alnum"
						groupSize={4}
						length={8}
						onChange={setChangeEmailCode}
						size="sm"
						value={changeEmailCode}
					/>
					<div className="mt-4 flex gap-2">
						<Button className="max-sm:h-11 flex-1" onPress={close} variant="secondary">
							Cancel
						</Button>
						<Button className="max-sm:h-11 flex-1" isDisabled={changeEmailCode.length < 8} onPress={close}>
							Confirm
						</Button>
					</div>
				</Modal>
			);

		default:
			return null;
	}
}
