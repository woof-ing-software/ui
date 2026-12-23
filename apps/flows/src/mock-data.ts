import type { AccountData } from '@woofing/ui';

/** Mara — the fully-populated account from the design docs. */
export function maraData(): AccountData {
	return {
		user: {
			username: 'mara',
			displayName: 'Mara',
			bio: 'Freelance illustrator. Mostly dogs, occasionally dragons.',
			birthday: 'July 4, 2001',
			birthdayVisibility: 'age',
		},
		socialAccounts: [
			{ id: 'discord-1', provider: 'discord', account: 'mara', isOnlySignIn: true, shownOnProfile: true },
		],
		profileLinks: [
			{ id: 'kofi', kind: 'kofi', url: 'ko-fi.com/maradraws' },
			{ id: 'patreon', kind: 'patreon', url: 'patreon.com/maradraws' },
			{ id: 'paypal', kind: 'paypal' },
			{
				id: 'kofi-suspended',
				kind: 'kofi',
				url: 'ko-fi.com/freebies4u',
				suspension: {
					appeal: 'pending',
					issuedAt: 'Jun 14, 2026',
					reason: 'The page impersonates another woof.ing artist, which violates the linked-content rules.',
					reference: 'SUS-3520',
				},
			},
		],
		customDomains: [
			{ id: 'd1', domain: 'maradraws.com', status: 'verified', method: 'dns', verifiedAt: 'Mar 12, 2026' },
			{
				id: 'd2',
				domain: 'art.mara.gallery',
				status: 'pending',
				method: 'dns',
				verification: {
					recordName: '_woofing.art.mara.gallery',
					recordValue: 'woofing-domain=b5db0e8ed67cacc4c3cd445e4d1f27a9',
				},
			},
			{
				id: 'd3',
				domain: 'freeart.click',
				status: 'suspended',
				method: 'dns',
				suspension: {
					appeal: 'none',
					issuedAt: 'Jul 2, 2026',
					reason: 'The site distributes other artists’ paid work for free, which violates the linked-content rules.',
					reference: 'SUS-3781',
				},
			},
		],
		about: {
			hostApp: 'Community',
			hostVersion: '2026.32.1',
			accountVersion: '3.4.0',
			api: 'v2 · edge-fra1',
			build: '8f31c2a · Aug 14',
			changelog: [
				{
					version: '2026.32',
					date: 'Aug 14, 2026',
					isCurrent: true,
					summary: 'Passkey sign-in on more browsers, faster gallery uploads, new report categories.',
				},
				{
					version: '2026.30',
					date: 'Jul 31, 2026',
					summary: 'Account app: email management, profile links.',
				},
				{
					version: '2026.28',
					date: 'Jul 17, 2026',
					summary: 'Auction reminders, profile links for Ko-fi and Patreon.',
				},
			],
		},
		sessions: [
			{
				id: 's1',
				device: 'Chrome · macOS',
				deviceKind: 'desktop',
				location: 'Berlin, Germany',
				lastActive: 'this device',
				method: 'passkey',
				isCurrent: true,
			},
			{
				id: 's2',
				device: 'woof.ing app · iOS',
				deviceKind: 'mobile',
				location: 'Berlin, Germany',
				lastActive: '2 hours ago',
				method: 'discord',
			},
			{
				id: 's3',
				device: 'Firefox · Windows',
				deviceKind: 'desktop',
				location: 'Leipzig, Germany',
				lastActive: '3 days ago',
				method: 'email',
			},
			{
				id: 's4',
				device: 'woof.ing desktop · Windows',
				deviceKind: 'desktop-app',
				location: 'Leipzig, Germany',
				lastActive: 'last week',
				method: 'google',
			},
		],
		passkeys: [
			{ id: 'p1', name: 'Chrome on macOS', kind: 'passkey', addedAt: 'today', lastUsed: 'just used' },
			{ id: 'p2', name: 'iCloud Keychain', kind: 'passkey', addedAt: 'Mar 2, 2026', lastUsed: '5 days ago' },
			{ id: 'p3', name: 'YubiKey 5C', kind: 'security-key', addedAt: 'Jan 12, 2026', lastUsed: 'never used' },
		],
		totp: { enabled: true, enabledAt: 'May 3, 2026' },
		recoveryCodes: { left: 8, total: 10 },
		emails: [
			{ id: 'e1', address: 'mara@fluff.art', isPrimary: true, verified: true, meta: 'added Aug 8, 2026' },
			{ id: 'e2', address: 'mara@gmail.com', verified: true, meta: 'added Feb 14, 2026' },
			{ id: 'e3', address: 'art@maradraws.com', verified: false, meta: 'code sent 5 min ago' },
		],
		emailNotifications: [
			{
				id: 'subscribed',
				label: 'Subscribed content',
				description: 'New posts from artists you follow, weekly recaps.',
				enabled: true,
			},
			{
				id: 'recommendations',
				label: 'Recommendations',
				description: 'Art and communities we think you’ll like, based on how you use woof.ing.',
				enabled: false,
			},
		],
		privacy: [
			{
				id: 'analytics',
				label: 'Usage analytics',
				description: 'Anonymous product analytics that help us improve woof.ing.',
				enabled: true,
			},
			{
				id: 'personalization',
				label: 'Personalization based on usage',
				description: 'Use your activity to tune feeds and recommendations. Off means defaults only.',
				enabled: false,
			},
		],
		notifications: [
			{
				id: 'blog-announcements',
				label: 'Blog — announcements',
				description: 'Platform news and policy changes.',
				enabled: true,
			},
			{
				id: 'blog-dev',
				label: 'Blog — dev diaries',
				description: 'What we’re building, every other week.',
				enabled: false,
			},
			{
				id: 'auction-bids',
				label: 'Auctions — your bids',
				description: 'Outbid alerts, wins, and closing reminders.',
				enabled: true,
			},
			{
				id: 'auction-follows',
				label: 'Auctions — from artists you follow',
				description: 'New auctions the moment they open.',
				enabled: true,
			},
		],
		followedArtists: [
			{ id: 'a1', displayName: 'Rooke', username: 'rookewolf', level: 'all' },
			{ id: 'a2', displayName: 'Sable', username: 'sabledraws', level: 'mentions' },
			{ id: 'a3', displayName: 'Pip', username: 'pipthefox', level: 'none' },
			{ id: 'a4', displayName: 'Nettle', username: 'nettleart', level: 'all' },
			{ id: 'a5', displayName: 'Bramble', username: 'bramblebeast', level: 'all' },
		],
		standing: 'warned',
		warnings: [
			{
				id: 'w1',
				reason: 'Reposting another artist’s work without credit.',
				reference: 'WRN-2419',
				issuedAt: 'Jul 30, 2026',
				expiresAt: 'Oct 28, 2026',
				expiresIn: 'in 81 days',
			},
			{
				id: 'w2',
				reason: 'Off-topic promotion in community threads',
				reference: 'WRN-1104',
				issuedAt: 'Feb 11, 2026',
				expiresAt: 'May 12, 2026',
				expired: true,
			},
			{
				id: 'w3',
				reason: 'Unmarked mature content',
				reference: 'WRN-0871',
				issuedAt: 'Sep 3, 2025',
				expiresAt: 'Dec 2, 2025',
				expired: true,
			},
			{
				id: 'w4',
				reason: 'Spam reactions on art posts',
				reference: 'WRN-0512',
				issuedAt: 'Apr 19, 2025',
				expiresAt: 'Jul 18, 2025',
				expired: true,
			},
		],
		archive: { status: 'ready', sizeLabel: '412 MB', expiresAt: 'Aug 15, 2026' },
		appearance: { theme: 'dark', timeFormat: '24h', language: 'en-US', syncAcrossDevices: false },
		developerMode: true,
		experiments: [
			{
				id: 'x1',
				name: '2026_03_navbar_density',
				description: 'Tighter navbar spacing and smaller app pill.',
				enabled: true,
				variants: ['Control', 'Cozy', 'Compact'],
				variant: 'Compact',
			},
			{ id: 'x2', name: '2026_06_uploader_v2', description: 'New chunked upload pipeline.', enabled: true },
			{
				id: 'x3',
				name: '2026_01_comment_reactions',
				description: 'Reactions on comments · 3 variants when enabled.',
				enabled: false,
				variants: ['Control', 'Subtle', 'Full'],
			},
		],
	};
}

/** Ranger — staff account: Experiments visible, clean standing. */
export function rangerData(): AccountData {
	const base = maraData();
	return {
		...base,
		user: {
			...base.user,
			username: 'ranger',
			displayName: 'Ranger',
			bio: 'woof.ing trust & safety.',
			isStaff: true,
			// renamed more than 30 days ago: the cooldown is over, the old name is still held
			previousUsername: { name: 'ranger_k9', renamedAt: 'Jun 20, 2026', claimableAt: 'Sep 18, 2026' },
		},
		standing: 'good',
		warnings: [],
		emails: [{ id: 'e1', address: 'ranger@woof.ing', isPrimary: true, verified: true, meta: 'added Jan 2, 2026' }],
		archive: { status: 'idle' },
		totp: { ...base.totp, requiredBy: 'woof.ing staff' },
		profileLinks: base.profileLinks.filter((link) => !link.suspension),
		customDomains: [],
		about: { ...base.about, hostApp: 'Support' },
	};
}

/** A fresh sign-up: Discord only, no email, no 2FA — every warning state shows. */
export function freshData(): AccountData {
	const base = maraData();
	return {
		...base,
		user: { username: 'maradraws', displayName: '', bio: '', birthday: 'July 4, 2001', birthdayVisibility: 'hidden' },
		emails: [],
		passkeys: [],
		totp: { enabled: false },
		recoveryCodes: { left: 0, total: 0 },
		sessions: [base.sessions[0]!],
		profileLinks: [
			{ id: 'kofi', kind: 'kofi' },
			{ id: 'patreon', kind: 'patreon' },
			{ id: 'paypal', kind: 'paypal' },
		],
		customDomains: [],
		standing: 'good',
		warnings: [],
		followedArtists: base.followedArtists.slice(0, 2),
		archive: { status: 'idle' },
		developerMode: false,
		experiments: [],
	};
}
