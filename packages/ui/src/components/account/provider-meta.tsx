import type { ReactNode } from 'react';

import { AppleIcon, DiscordIcon, GoogleIcon, KofiIcon, PatreonIcon, PayPalIcon, XIcon } from '../icons/brands.js';
import type { ProfileLinkKind, SocialProvider } from './types.js';

export function providerIcon(provider: SocialProvider, className?: string) {
	switch (provider) {
		case 'discord':
			return <DiscordIcon className={className ?? 'size-4'} />;
		case 'google':
			return <GoogleIcon className={className ?? 'size-4'} />;
		case 'x':
			return <XIcon className={className ?? 'size-3.5'} />;
		case 'apple':
			return <AppleIcon className={className ?? 'size-4'} />;
	}
}

export const PROVIDER_NAMES: Record<SocialProvider, string> = {
	apple: 'Apple',
	discord: 'Discord',
	google: 'Google',
	x: 'Twitter / X',
};

/** Icon square tint for a provider row (Discord blurple, neutral otherwise). */
export function providerTint(provider: SocialProvider) {
	return provider === 'discord'
		? 'rounded-[9px] border-0 [background:color-mix(in_srgb,#5865F2_16%,transparent)]'
		: 'rounded-[9px] border-0 bg-text/7 text-text';
}

export const LINK_META: Record<
	ProfileLinkKind,
	{ readonly icon: ReactNode; readonly name: string; readonly prefix: string; readonly tint: string }
> = {
	kofi: {
		icon: <KofiIcon className="size-4" />,
		name: 'Ko-fi',
		prefix: 'ko-fi.com/',
		tint: '[background:color-mix(in_srgb,#FF5E5B_14%,transparent)]',
	},
	patreon: {
		icon: <PatreonIcon className="size-[15px]" />,
		name: 'Patreon',
		prefix: 'patreon.com/',
		tint: '[background:color-mix(in_srgb,#f96854_14%,transparent)]',
	},
	paypal: {
		icon: <PayPalIcon className="size-[15px]" />,
		name: 'PayPal',
		prefix: 'paypal.me/',
		tint: '[background:color-mix(in_srgb,#31a8e0_14%,transparent)]',
	},
};
