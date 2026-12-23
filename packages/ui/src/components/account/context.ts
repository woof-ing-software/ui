import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';

import type {
	AccountData,
	AccountPage,
	CustomDomain,
	EmailAddress,
	FollowLevel,
	FollowedArtist,
	ProfileLink,
	ProfileLinkKind,
	Session,
	SocialProvider,
	StepUpMethod,
} from './types.js';

/** Every mutation the panel can ask the host to perform. */
export type AccountAction =
	| { readonly enabled: boolean; readonly type: 'developer-mode' }
	| { readonly enabled?: boolean; readonly id: string; readonly type: 'experiment'; readonly variant?: string }
	| {
			readonly enabled: boolean;
			readonly group: 'emailNotifications' | 'notifications' | 'privacy';
			readonly id: string;
			readonly type: 'toggle';
	  }
	| { readonly id: string; readonly level: FollowLevel; readonly type: 'artist-level' }
	| { readonly id: string; readonly type: 'email-make-primary' }
	| { readonly id: string; readonly type: 'email-remove' }
	| { readonly id: string; readonly shown: boolean; readonly type: 'social-visibility' }
	| { readonly id: string; readonly target: 'domain' | 'link'; readonly type: 'appeal' }
	| { readonly id: string; readonly type: 'domain-remove' }
	| { readonly id: string; readonly type: 'domain-verify' }
	| { readonly id: string; readonly type: 'kill-session' }
	| { readonly id: string; readonly type: 'link-remove' }
	| { readonly id: string; readonly type: 'social-unlink' }
	| { readonly id: string; readonly type: 'unfollow' }
	| { readonly domain: string; readonly type: 'domain-add' }
	| { readonly kind: ProfileLinkKind; readonly type: 'link-add'; readonly url: string }
	| { readonly name: string; readonly type: 'rename' }
	| { readonly provider: SocialProvider; readonly type: 'social-link' }
	| { readonly patch: Partial<AccountData['appearance']>; readonly type: 'appearance' }
	| {
			readonly patch: {
				readonly bio?: string;
				readonly birthdayVisibility?: AccountData['user']['birthdayVisibility'];
				readonly displayName?: string;
			};
			readonly type: 'profile-save';
	  }
	| { readonly type: 'archive-download' }
	| { readonly type: 'archive-request' }
	| { readonly type: 'delete-account' }
	| { readonly type: 'disable-account' }
	| { readonly type: 'logout' }
	| { readonly type: 'regenerate-codes' }
	| { readonly type: 'revert-username' }
	| { readonly type: 'sign-out-everywhere' }
	| { readonly type: 'totp-off' };

/** Multi-step overlays the panel drives itself. */
export type PanelFlow =
	| { readonly artist: FollowedArtist; readonly kind: 'unfollow' }
	| { readonly codes: readonly string[]; readonly kind: 'recovery-codes' }
	| { readonly domain: CustomDomain; readonly fromAdd?: boolean; readonly kind: 'verify-domain' }
	| { readonly email: EmailAddress; readonly kind: 'change-email' }
	| { readonly kind: 'add-domain' }
	| { readonly kind: 'add-link'; readonly link: ProfileLink }
	| { readonly kind: 'change-username' }
	| { readonly kind: 'delete-account' }
	| { readonly kind: 'disable-account' }
	| { readonly kind: 'logout' }
	| { readonly kind: 'regenerate-codes' }
	| { readonly kind: 'rename-meaning'; readonly name: string }
	| { readonly from: string; readonly kind: 'rename-saved'; readonly name: string }
	| { readonly kind: 'revert-username' }
	| { readonly kind: 'sign-out-everywhere' }
	| {
			readonly kind: 'step-up';
			onVerified(): void;
			readonly options?: readonly StepUpMethod[];
			readonly reason: ReactNode;
			/** Short subject for the method pane title — e.g. "Becoming @maradraws" (15b). */
			readonly subject?: ReactNode;
	  }
	| { readonly kind: 'suspension'; readonly target: SuspensionTarget }
	| { readonly kind: 'totp-locked' }
	| { readonly kind: 'totp-off-check' }
	| { readonly kind: 'totp-off-warning' }
	| { readonly kill: Session; readonly kind: 'kill-session' };

/** What the suspension-reason modal (12a/12b) was opened for. */
export type SuspensionTarget =
	| { readonly domain: CustomDomain; readonly type: 'domain' }
	| { readonly link: ProfileLink; readonly type: 'link' };

export type AccountPanelHandlers = {
	act(action: AccountAction): void;
	checkUsernameAvailability?(name: string): boolean;
	generateRecoveryCodes?(): readonly string[];
};

/** Pending edits a page wants guarded: the panel blocks navigation and shows the save bar. */
export type UnsavedHandlers = { onReset(): void; onSave(): void };

export type AccountPanelContextValue = {
	act(action: AccountAction): void;
	readonly data: AccountData;
	navigate(page: AccountPage): void;
	openFlow(flow: PanelFlow): void;
	registerUnsaved(state: UnsavedHandlers | null): void;
	/** Step-up factors available right now (never includes what's being removed). */
	stepUpOptions(exclude?: StepUpMethod): readonly StepUpMethod[];
};

export const AccountPanelContext = createContext<AccountPanelContextValue | null>(null);

export function useAccountPanel() {
	const context = useContext(AccountPanelContext);
	if (!context) {
		throw new Error('useAccountPanel must be used inside <AccountPanel>');
	}

	return context;
}
