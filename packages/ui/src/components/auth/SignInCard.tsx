import { useState } from 'react';
import type { ReactNode } from 'react';
import { Button as RACButton } from 'react-aria-components';

import { Badge } from '../Badge.js';
import { ArrowRightIcon, MailIcon, PasskeyIcon } from '../icons/glyphs.js';
import { InputBox } from '../InputBox.js';
import { OrDivider } from '../OrDivider.js';
import { ProviderButton } from '../ProviderButton.js';
import { AuthCard, AuthCardFooter } from './AuthCard.js';

export type SignInProvider = {
	readonly icon: ReactNode;
	readonly id: string;
	readonly name: string;
	readonly status?: 'enabled' | 'soon';
};

export type SignInCardProps = {
	readonly error?: ReactNode;
	/** Method used on this device last time — 'passkey', 'email', or a provider id. Promotes it visually. */
	readonly lastUsed?: string | null;
	onEmail(email: string): void;
	onPasskey(): void;
	onProvider(id: string): void;
	readonly providers: readonly SignInProvider[];
};

/** One screen for sign-in and sign-up (design 1a–1e). */
export function SignInCard(props: SignInCardProps) {
	const { error, lastUsed, providers } = props;
	const [email, setEmail] = useState('');
	const lastProvider = providers.find((provider) => provider.id === lastUsed);
	const emailIsLastUsed = lastUsed === 'email';

	const passkeyHero = (
		<div className="relative">
			{lastUsed === 'passkey' ? (
				<Badge
					className="ring-surface pointer-events-none absolute -top-2.5 right-3.5 z-1 ring-3"
					variant="accent-solid"
				>
					Last used
				</Badge>
			) : null}
			<RACButton
				className="bg-accent text-on-accent outline-accent flex h-11.5 w-full cursor-pointer items-center justify-center gap-2 rounded-full text-[14.5px] font-bold shadow-[0_10px_24px_color-mix(in_srgb,var(--accent)_28%,transparent)] outline-0 transition-[filter] hover:brightness-106 focus-visible:outline-2 [&:focus-visible:not([data-focused])]:outline-2 outline-offset-2 max-sm:h-12"
				onPress={() => props.onPasskey()}
			>
				<PasskeyIcon className="size-[18px]" />
				Sign in with a passkey
			</RACButton>
		</div>
	);

	const emailRow = (
		<div className="relative">
			{emailIsLastUsed ? (
				<Badge className="pointer-events-none absolute -top-4 right-3.5 z-1" variant="accent-outline">
					Last used
				</Badge>
			) : null}
			<form
				onSubmit={(event) => {
					event.preventDefault();
					if (email) {
						props.onEmail(email);
					}
				}}
			>
				<InputBox
					aria-label="Email"
					className="h-10.5 py-0 pr-1.5 max-sm:h-11"
					inputClassName="py-0 text-[13.5px]"
					onChange={setEmail}
					placeholder="you@example.com"
					prefix={<MailIcon className="text-muted size-4" />}
					shape="pill"
					suffix={
						<button
							aria-label="Continue with email"
							className="bg-surface-2 text-muted hover:text-text outline-accent grid size-8 cursor-pointer place-items-center rounded-full border-0 outline-0 transition-colors focus-visible:outline-2 [&:focus-visible:not([data-focused])]:outline-2"
							type="submit"
						>
							<ArrowRightIcon className="size-4" />
						</button>
					}
					tone={emailIsLastUsed ? 'active' : 'default'}
					type="email"
					value={email}
				/>
			</form>
		</div>
	);

	const secondaryProviders = providers.filter((provider) => provider !== lastProvider);

	return (
		<AuthCard subtitle={lastUsed ? 'Welcome back.' : 'Sign in — new accounts use the same buttons.'} withWordmark>
			{error ? (
				<p className="border-danger/40 bg-danger/8 text-text mb-3.5 rounded-xl border px-3.5 py-3 text-[12.5px] leading-normal">
					{error}
				</p>
			) : null}

			{lastProvider ? (
				<>
					<div className="relative">
						<Badge className="pointer-events-none absolute -top-2 right-3.5 z-1" variant="accent-outline">
							Last used
						</Badge>
						<ProviderButton
							className="text-sm"
							icon={lastProvider.icon}
							onPress={() => props.onProvider(lastProvider.id)}
							state="promoted"
						>
							Continue with {lastProvider.name}
						</ProviderButton>
					</div>
					<OrDivider className="my-3.5">other ways in</OrDivider>
					<RACButton
						className="bg-accent/16 text-accent-ink outline-accent mb-2.5 flex h-10.5 w-full cursor-pointer items-center justify-center gap-2 rounded-full text-sm font-bold outline-0 transition-colors hover:bg-accent/22 focus-visible:outline-2 [&:focus-visible:not([data-focused])]:outline-2 max-sm:h-11"
						onPress={() => props.onPasskey()}
					>
						<PasskeyIcon className="size-[17px]" />
						Sign in with a passkey
					</RACButton>
				</>
			) : (
				<>
					{passkeyHero}
					<OrDivider className="my-4">or continue with</OrDivider>
				</>
			)}

			<div className="grid gap-2.5">
				{secondaryProviders.map((provider) => (
					<ProviderButton
						icon={provider.icon}
						key={provider.id}
						onPress={() => props.onProvider(provider.id)}
						state={provider.status === 'soon' ? 'soon' : 'default'}
					>
						{provider.name}
					</ProviderButton>
				))}
			</div>

			<OrDivider className="my-4">or</OrDivider>
			{emailRow}
			<p className="text-muted mt-2 px-0.5 text-xs max-sm:text-center">We’ll send you a link or a code.</p>
			<AuthCardFooter />
		</AuthCard>
	);
}
