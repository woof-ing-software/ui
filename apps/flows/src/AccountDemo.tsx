import { AccountPanel, Button, Wordmark } from '@woofing/ui';
import type { AccountAction, AccountData } from '@woofing/ui';
import { useEffect, useState } from 'react';

import { freshData, maraData, rangerData } from './mock-data.js';

export type AccountPreset = 'fresh' | 'mara' | 'ranger';

const PRESETS: Record<AccountPreset, () => AccountData> = {
	mara: maraData,
	ranger: rangerData,
	fresh: freshData,
};

const HOST_TILES = [
	'linear-gradient(160deg,#8f7bf5,#4a3f8f)',
	'linear-gradient(160deg,#f7b267,#7c3f58)',
	'linear-gradient(160deg,#7fe0c3,#2b6f61)',
	'linear-gradient(160deg,#f6a5c0,#8f5a7b)',
	'linear-gradient(160deg,#9bc8ff,#3e5f9e)',
	'linear-gradient(160deg,#ffd28a,#b0722a)',
	'linear-gradient(160deg,#c9f07f,#4f7c2b)',
	'linear-gradient(160deg,#f0a97f,#7c452b)',
];

/** Applies an AccountAction to the mock snapshot — the "backend" of the playground. */
function reduce(data: AccountData, action: AccountAction): AccountData {
	switch (action.type) {
		case 'profile-save':
			return { ...data, user: { ...data.user, ...action.patch } };
		case 'appearance': {
			if (action.patch.theme) {
				document.documentElement.dataset.theme = action.patch.theme;
			}

			return { ...data, appearance: { ...data.appearance, ...action.patch } };
		}

		case 'toggle': {
			const group = data[action.group].map((toggle) =>
				toggle.id === action.id ? { ...toggle, enabled: action.enabled } : toggle,
			);
			return { ...data, [action.group]: group };
		}

		case 'artist-level':
			return {
				...data,
				followedArtists: data.followedArtists.map((artist) =>
					artist.id === action.id ? { ...artist, level: action.level } : artist,
				),
			};
		case 'unfollow':
			return { ...data, followedArtists: data.followedArtists.filter((artist) => artist.id !== action.id) };
		case 'developer-mode':
			return { ...data, developerMode: action.enabled };
		case 'experiment':
			return {
				...data,
				experiments: data.experiments.map((experiment) =>
					experiment.id === action.id
						? {
								...experiment,
								enabled: action.enabled ?? experiment.enabled,
								variant: action.variant ?? experiment.variant,
							}
						: experiment,
				),
			};
		case 'social-visibility':
			return {
				...data,
				socialAccounts: data.socialAccounts.map((social) =>
					social.id === action.id ? { ...social, shownOnProfile: action.shown } : social,
				),
			};
		case 'social-link':
			return {
				...data,
				socialAccounts: [
					...data.socialAccounts,
					{
						id: `${action.provider}-${data.socialAccounts.length + 1}`,
						provider: action.provider,
						account: `${data.user.username}-alt`,
						shownOnProfile: false,
					},
				],
			};
		case 'social-unlink':
			return { ...data, socialAccounts: data.socialAccounts.filter((social) => social.id !== action.id) };
		case 'link-add': {
			const empty = data.profileLinks.find((link) => link.kind === action.kind && !link.url);
			return {
				...data,
				profileLinks: empty
					? data.profileLinks.map((link) => (link.id === empty.id ? { ...link, url: action.url } : link))
					: [
							...data.profileLinks,
							{ id: `${action.kind}-${data.profileLinks.length + 1}`, kind: action.kind, url: action.url },
						],
			};
		}

		case 'link-remove':
			return { ...data, profileLinks: data.profileLinks.filter((link) => link.id !== action.id) };
		case 'domain-add':
			return {
				...data,
				customDomains: [
					...data.customDomains,
					{
						id: action.domain,
						domain: action.domain,
						status: 'pending',
						method: 'dns',
						verification: {
							recordName: `_woofing.${action.domain}`,
							recordValue: `woofing-domain=${randomChunk()}${randomChunk()}${randomChunk()}`,
						},
					},
				],
			};
		case 'domain-verify':
			return {
				...data,
				customDomains: data.customDomains.map((domain) =>
					domain.id === action.id
						? { ...domain, status: 'verified', verifiedAt: 'just now', verification: undefined }
						: domain,
				),
			};
		case 'domain-remove':
			return { ...data, customDomains: data.customDomains.filter((domain) => domain.id !== action.id) };
		case 'appeal':
			return action.target === 'domain'
				? {
						...data,
						customDomains: data.customDomains.map((domain) =>
							domain.id === action.id && domain.suspension
								? { ...domain, suspension: { ...domain.suspension, appeal: 'pending' } }
								: domain,
						),
					}
				: {
						...data,
						profileLinks: data.profileLinks.map((link) =>
							link.id === action.id && link.suspension
								? { ...link, suspension: { ...link.suspension, appeal: 'pending' } }
								: link,
						),
					};
		case 'kill-session':
			return { ...data, sessions: data.sessions.filter((session) => session.id !== action.id) };
		case 'sign-out-everywhere':
			return { ...data, sessions: data.sessions.filter((session) => session.isCurrent) };
		case 'regenerate-codes':
			return { ...data, recoveryCodes: { left: 10, total: 10 } };
		case 'totp-off':
			return { ...data, totp: { enabled: false }, recoveryCodes: { left: 0, total: 0 } };
		case 'rename':
			return {
				...data,
				user: {
					...data.user,
					username: action.name,
					previousUsername: { name: data.user.username, renamedAt: 'Aug 8, 2026', claimableAt: 'Nov 6, 2026' },
					// 30 days after the rename; the old name is held for 90
					renameUnlocksAt: 'Sep 7, 2026',
				},
			};
		case 'revert-username': {
			const previous = data.user.previousUsername;
			if (!previous) {
				return data;
			}

			return { ...data, user: { ...data.user, username: previous.name, previousUsername: undefined } };
		}

		case 'email-make-primary':
			return {
				...data,
				emails: data.emails.map((email) => ({ ...email, isPrimary: email.id === action.id })),
			};
		case 'email-remove':
			return { ...data, emails: data.emails.filter((email) => email.id !== action.id) };
		case 'archive-request':
			return { ...data, archive: { status: 'preparing', requestedAgo: 'just now' } };
		case 'archive-download':
		case 'logout':
		case 'delete-account':
		case 'disable-account':
			return data;
	}
}

export function AccountDemo() {
	const [preset, setPreset] = useState<AccountPreset>('mara');
	const [data, setData] = useState<AccountData>(maraData);
	const [isOpen, setIsOpen] = useState(true);
	const [lastEvent, setLastEvent] = useState<string>();

	useEffect(() => {
		if (!isOpen) {
			return;
		}

		const onKey = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				setIsOpen(false);
			}
		};

		globalThis.addEventListener('keydown', onKey);
		return () => globalThis.removeEventListener('keydown', onKey);
	}, [isOpen]);

	const act = (action: AccountAction) => {
		setLastEvent(JSON.stringify(action));
		if (action.type === 'logout' || action.type === 'delete-account' || action.type === 'disable-account') {
			setIsOpen(false);
			return;
		}

		setData((current) => reduce(current, action));
		// the archive takes a moment to "prepare"
		if (action.type === 'archive-request') {
			setTimeout(() => {
				setData((current) =>
					current.archive.status === 'preparing'
						? { ...current, archive: { status: 'ready', sizeLabel: '412 MB', expiresAt: 'Aug 15, 2026' } }
						: current,
				);
			}, 2_500);
		}
	};

	return (
		<div className="relative min-h-[calc(100dvh-49px)] overflow-hidden">
			{/* fake host app behind the overlay */}
			<div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-4">
				{HOST_TILES.map((tile) => (
					<div className="h-[150px] rounded-xl" key={tile} style={{ background: tile }} />
				))}
			</div>

			{isOpen ? (
				<div className="absolute inset-0 z-40 overflow-y-auto [background:rgba(10,7,13,0.6)] max-md:p-0 md:p-8">
					<div className="mx-auto max-w-[1040px] max-md:h-full max-md:max-w-none">
						<AccountPanel
							data={data}
							handlers={{
								act,
								checkUsernameAvailability: (name) => !['mara', 'ranger', 'admin'].includes(name.toLowerCase()),
								generateRecoveryCodes: () => Array.from({ length: 10 }, () => `${randomChunk()}-${randomChunk()}`),
							}}
							onClose={() => setIsOpen(false)}
						/>
					</div>
				</div>
			) : (
				<div className="absolute inset-0 z-40 grid place-items-center [background:rgba(10,7,13,0.35)]">
					<div className="bg-surface border-line grid justify-items-center gap-3 rounded-2xl border p-6 shadow-[0_30px_70px_rgba(0,0,0,0.5)]">
						<Wordmark />
						<p className="text-muted m-0 text-[13px]">Panel closed{lastEvent ? ` — last action: ${lastEvent}` : ''}.</p>
						<div className="flex gap-2">
							<Button onPress={() => setIsOpen(true)}>Open account panel</Button>
							<Button
								onPress={() => {
									setData(PRESETS[preset]());
									setIsOpen(true);
								}}
								variant="secondary"
							>
								Reset data
							</Button>
						</div>
						<div className="flex gap-1.5">
							{(Object.keys(PRESETS) as AccountPreset[]).map((key) => (
								<Button
									key={key}
									onPress={() => {
										setPreset(key);
										setData(PRESETS[key]());
										setIsOpen(true);
									}}
									size="sm"
									variant={preset === key ? 'primary' : 'ghost'}
								>
									{key}
								</Button>
							))}
						</div>
					</div>
				</div>
			)}
		</div>
	);
}

function randomChunk() {
	return Math.random().toString(36).slice(2, 6);
}
