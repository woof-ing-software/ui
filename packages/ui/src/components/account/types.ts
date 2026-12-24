/* Data contract for the account app-in-an-app. The host supplies a snapshot plus
   handlers; every mutation goes through a handler so the panel stays presentational. */

export type AccountPage =
	| 'about'
	| 'appearance'
	| 'data'
	| 'developer'
	| 'email-privacy'
	| 'experiments'
	| 'identity'
	| 'notifications'
	| 'profile'
	| 'security'
	| 'standing';

export type BirthdayVisibility = 'age' | 'date' | 'hidden';

export type SocialProvider = 'apple' | 'discord' | 'google' | 'x';

export type SocialAccount = {
	/** e.g. "mara" or "@maradraws" */
	readonly account: string;
	readonly id: string;
	/** The only remaining sign-in method cannot be unlinked. */
	readonly isOnlySignIn?: boolean;
	readonly provider: SocialProvider;
	readonly shownOnProfile: boolean;
};

export type ProfileLinkKind = 'kofi' | 'patreon' | 'paypal';

/** A moderation hold on a profile link or custom domain — separate from account standing (12a/12b). */
export type Suspension = {
	readonly appeal: 'none' | 'pending';
	readonly issuedAt: string;
	readonly reason: string;
	readonly reference: string;
};

export type ProfileLink = {
	readonly id: string;
	readonly kind: ProfileLinkKind;
	/** Present = hidden from the profile until the appeal clears. */
	readonly suspension?: Suspension;
	/** Absent = "Not added". */
	readonly url?: string;
};

export type DomainVerification = {
	readonly recordName: string;
	readonly recordValue: string;
};

export type CustomDomain = {
	readonly domain: string;
	readonly id: string;
	readonly method?: 'dns' | 'https-file';
	readonly status: 'pending' | 'suspended' | 'verified';
	readonly suspension?: Suspension;
	/** Ownership-proof record, present while status is 'pending'. */
	readonly verification?: DomainVerification;
	readonly verifiedAt?: string;
};

export type SessionMethod = 'discord' | 'email' | 'google' | 'passkey';

export type Session = {
	readonly device: string;
	readonly deviceKind: 'desktop' | 'desktop-app' | 'mobile';
	readonly id: string;
	readonly isCurrent?: boolean;
	readonly lastActive: string;
	readonly location: string;
	readonly method: SessionMethod;
};

export type Passkey = {
	readonly addedAt: string;
	readonly id: string;
	readonly kind: 'passkey' | 'security-key';
	readonly lastUsed: string;
	readonly name: string;
};

export type EmailAddress = {
	readonly address: string;
	readonly id: string;
	readonly isPrimary?: boolean;
	/** "added Aug 8, 2026" or "code sent 5 min ago" */
	readonly meta: string;
	readonly verified: boolean;
};

export type StandingTier = 'good' | 'suspended' | 'warned';

export type StandingWarning = {
	readonly expiresAt: string;
	readonly expired?: boolean;
	readonly expiresIn?: string;
	readonly id: string;
	readonly issuedAt: string;
	readonly reason: string;
	readonly reference: string;
};

export type ArchiveState =
	| {
			readonly status: 'cooldown';
			readonly requestedAt: string;
			readonly unlocksAt: string;
			/** Short countdown for the locked button — e.g. "In 10 days". */
			readonly unlocksIn?: string;
	  }
	| { readonly status: 'idle' }
	| { readonly status: 'preparing'; readonly requestedAgo: string }
	| { readonly status: 'ready'; readonly expiresAt: string; readonly sizeLabel: string };

export type FollowLevel = 'all' | 'mentions' | 'none';

export type FollowedArtist = {
	readonly displayName: string;
	readonly id: string;
	readonly level: FollowLevel;
	readonly username: string;
};

export type NotificationToggle = {
	readonly description: string;
	readonly enabled: boolean;
	readonly id: string;
	readonly label: string;
};

export type Experiment = {
	readonly description: string;
	readonly enabled: boolean;
	readonly id: string;
	readonly name: string;
	readonly variant?: string;
	readonly variants?: readonly string[];
};

export type StepUpMethod = 'email' | 'passkey' | 'totp';

export type ChangelogEntry = {
	readonly date: string;
	readonly isCurrent?: boolean;
	readonly summary: string;
	readonly version: string;
};

/** Versions + changelog for the About page (9a). */
export type AboutInfo = {
	readonly accountVersion: string;
	readonly api: string;
	readonly build: string;
	readonly changelog: readonly ChangelogEntry[];
	/** Host app name shown as "connected as" context — e.g. "Community". */
	readonly hostApp: string;
	readonly hostVersion: string;
};

export type AccountData = {
	readonly about: AboutInfo;
	readonly appearance: {
		readonly language: string;
		readonly syncAcrossDevices: boolean;
		readonly theme: 'black' | 'dark' | 'light';
		readonly timeFormat: '12h' | '24h';
	};
	readonly archive: ArchiveState;
	readonly customDomains: readonly CustomDomain[];
	readonly developerMode: boolean;
	readonly emailNotifications: readonly NotificationToggle[];
	readonly emails: readonly EmailAddress[];
	readonly experiments: readonly Experiment[];
	readonly followedArtists: readonly FollowedArtist[];
	readonly notifications: readonly NotificationToggle[];
	readonly passkeys: readonly Passkey[];
	readonly privacy: readonly NotificationToggle[];
	readonly profileLinks: readonly ProfileLink[];
	readonly recoveryCodes: { readonly left: number; readonly total: number };
	readonly sessions: readonly Session[];
	readonly socialAccounts: readonly SocialAccount[];
	readonly standing: StandingTier;
	readonly totp: {
		readonly enabled: boolean;
		readonly enabledAt?: string;
		/** Set when a role (staff, active moderation) forbids turning 2FA off — e.g. "woof.ing staff" (8e). */
		readonly requiredBy?: string;
	};
	readonly user: {
		readonly bio: string;
		readonly birthday: string;
		readonly birthdayVisibility: BirthdayVisibility;
		readonly displayName: string;
		readonly isStaff?: boolean;
		/**
		 * The one old username reserved for the account: the name it most recently renamed away from.
		 * Nobody else can take it, and the account can go back to it, until `claimableAt`. Leave it out
		 * once the account has gone back or the reservation has ended.
		 */
		readonly previousUsername?: { readonly claimableAt: string; readonly name: string; readonly renamedAt: string };
		/**
		 * Day the next rename is allowed, formatted for display. Its presence alone locks the rename
		 * button: the panel never compares it with today, so send it only while a rename is not allowed
		 * and leave it out once one is. Give a day on which a rename works from the start. A separate
		 * date from `previousUsername.claimableAt`: going back to the old name ends the reservation but
		 * not this wait.
		 */
		readonly renameUnlocksAt?: string;
		readonly username: string;
	};
	readonly warnings: readonly StandingWarning[];
};

/** Which step-up factors the account can use right now. */
export type StepUpOptions = readonly StepUpMethod[];
