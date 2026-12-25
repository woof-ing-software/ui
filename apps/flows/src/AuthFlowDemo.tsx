import {
	AgreementsStep,
	AppleIcon,
	AuthCard,
	BirthdayStep,
	BlueskyIcon,
	Button,
	ChallengeCard,
	DialogIcon,
	DiscordIcon,
	EmailCodeStep,
	EmailConflictStep,
	EmailConsentStep,
	GoogleIcon,
	MastodonIcon,
	PasskeyIcon,
	PasskeyNameCard,
	PasskeyNudgeCard,
	PasskeySavedCard,
	SignInCard,
	UsernameStep,
	XIcon,
} from '@woofing/ui';
import type { AgreementDoc, ChallengeMethods, SignInProvider } from '@woofing/ui';
import { useState } from 'react';

const PROVIDERS: readonly SignInProvider[] = [
	{ id: 'discord', name: 'Discord', icon: <DiscordIcon /> },
	{ id: 'google', name: 'Google', icon: <GoogleIcon /> },
	{ id: 'x', name: 'Twitter / X', icon: <XIcon /> },
	{ id: 'apple', name: 'Apple', icon: <AppleIcon /> },
	{ id: 'bluesky', name: 'Bluesky', icon: <BlueskyIcon className="size-4 opacity-70" />, status: 'soon' },
	{ id: 'mastodon', name: 'Mastodon', icon: <MastodonIcon className="size-4 opacity-70" />, status: 'soon' },
];

const AGREEMENTS: readonly AgreementDoc[] = [
	{
		id: 'tos',
		label: (
			<>
				I’ve read and accept the{' '}
				<a className="text-accent-text font-semibold underline underline-offset-3" href="#tos">
					Terms of Service
				</a>
				.
			</>
		),
	},
	{
		id: 'privacy',
		label: (
			<>
				I’ve read and accept the{' '}
				<a className="text-accent-text font-semibold underline underline-offset-3" href="#privacy">
					Privacy Policy
				</a>
				.
			</>
		),
	},
	{
		id: 'content-2026-08',
		notice: true,
		label: (
			<>
				I acknowledge the{' '}
				<a className="text-accent-text font-semibold underline underline-offset-3" href="#content">
					Content Policy update
				</a>{' '}
				<span className="text-muted">(August 2026)</span>.
			</>
		),
	},
];

export type AuthScenario = {
	/** What verifying an email address turns out to mean. */
	readonly emailOwner: 'conflict' | 'existing' | 'new';
	/** 2FA on the existing account (@mara). */
	readonly existing2fa: 'none' | 'passkey-codes' | 'totp' | 'totp-email';
	readonly lastUsed: 'discord' | 'email' | 'none' | 'passkey';
};

type Step =
	| { readonly id: 'agreements'; readonly email?: string; readonly flow: 'email' | 'provider' }
	| { readonly id: 'birthday'; readonly email?: string; readonly flow: 'email' | 'provider' }
	| { readonly id: 'challenge' }
	| { readonly id: 'conflict'; readonly email: string }
	| { readonly id: 'consent' }
	| { readonly id: 'consent-code'; readonly email: string }
	| { readonly id: 'done'; readonly username: string }
	| { readonly id: 'email-code'; readonly email: string }
	| { readonly id: 'nudge'; readonly username: string }
	| { readonly id: 'nudge-name'; readonly username: string }
	| { readonly id: 'nudge-saved'; readonly name: string; readonly username: string }
	| { readonly id: 'signin' }
	| {
			readonly id: 'username';
			readonly email?: string;
			readonly flow: 'email' | 'provider';
			readonly prefill?: string;
	  };

const TAKEN_USERNAMES = new Set(['mara', 'ranger', 'admin']);

/** Wrong-code testing: any all-zero code is rejected. */
function isBadCode(code: string) {
	return /^0+$/.test(code);
}

export function AuthFlowDemo({ scenario }: { readonly scenario: AuthScenario }) {
	const [step, setStep] = useState<Step>({ id: 'signin' });
	const [codeError, setCodeError] = useState<string>();
	const [usernameError, setUsernameError] = useState(false);
	const [signupEmail, setSignupEmail] = useState<string>();

	const go = (next: Step) => {
		setCodeError(undefined);
		setUsernameError(false);
		setStep(next);
	};

	// where onboarding lands after the last step: new accounts get the passkey nudge
	const finish = (username: string) => go({ id: 'nudge', username });

	const challengeMethods: ChallengeMethods = {
		totp: scenario.existing2fa !== 'none',
		emailCode:
			scenario.existing2fa === 'totp-email' || scenario.existing2fa === 'passkey-codes'
				? { maskedEmail: 'm•••@fluff.art' }
				: undefined,
		passkey: scenario.existing2fa === 'passkey-codes',
	};

	const totalSteps = 4;

	switch (step.id) {
		case 'signin':
			return (
				<SignInCard
					lastUsed={scenario.lastUsed === 'none' ? null : scenario.lastUsed}
					onEmail={(email) => go({ id: 'email-code', email })}
					onPasskey={() => go({ id: 'done', username: 'mara' })}
					onProvider={() => go({ id: 'consent' })}
					// returning devices drop the "Soon" placeholders (1b/1c)
					providers={
						scenario.lastUsed === 'none' ? PROVIDERS : PROVIDERS.filter((provider) => provider.status !== 'soon')
					}
				/>
			);

		case 'consent':
			return (
				<EmailConsentStep
					onContinue={(email) => {
						setSignupEmail(email);
						go({ id: 'consent-code', email });
					}}
					onSkip={() => {
						setSignupEmail(undefined);
						go({ id: 'username', flow: 'provider', prefill: 'maradraws' });
					}}
					prefill="mara@fluff.art"
					providerIcon={<DiscordIcon className="size-4" />}
					providerName="Discord"
					step={{ current: 1, total: totalSteps }}
				/>
			);

		case 'consent-code':
			return (
				<EmailCodeStep
					email={step.email}
					error={codeError}
					onBack={() => go({ id: 'consent' })}
					onResend={() => setCodeError(undefined)}
					onSubmit={(code) => {
						if (isBadCode(code)) {
							setCodeError('That code is wrong or expired.');
							return;
						}

						if (scenario.emailOwner === 'conflict') {
							go({ id: 'conflict', email: step.email });
						} else {
							go({ id: 'username', flow: 'provider', prefill: 'maradraws' });
						}
					}}
					step={{ current: 1, total: totalSteps }}
				/>
			);

		case 'conflict':
			return (
				<EmailConflictStep
					email={step.email}
					existingSince="May 2024"
					existingUsername="mara"
					onKeepNew={() => {
						setSignupEmail(undefined);
						go({ id: 'username', flow: 'provider', prefill: 'maradraws' });
					}}
					onLink={() => go({ id: 'done', username: 'mara' })}
					providerAccount="mara#0001"
					providerIcon={<DiscordIcon className="size-[17px]" />}
					providerName="Discord"
				/>
			);

		case 'email-code':
			return (
				<EmailCodeStep
					email={step.email}
					error={codeError}
					message={
						<>
							We sent an 8-character code to <b className="text-text font-semibold">{step.email}</b>. Verifying creates
							your account — if this address already has one, you’ll simply be signed in.
						</>
					}
					onResend={() => setCodeError(undefined)}
					onSubmit={(code) => {
						if (isBadCode(code)) {
							setCodeError('That code is wrong or expired.');
							return;
						}

						setSignupEmail(step.email);
						if (scenario.emailOwner === 'existing') {
							if (scenario.existing2fa === 'none') {
								go({ id: 'done', username: 'mara' });
							} else {
								go({ id: 'challenge' });
							}
						} else {
							go({ id: 'username', flow: 'email' });
						}
					}}
					stepLabel="Signing up with email"
					submitLabel="Verify"
					title="Check your email"
				/>
			);

		case 'username': {
			const stepMeta = step.flow === 'provider' ? { current: 2, total: totalSteps } : { current: 1, total: 3 };
			return (
				<UsernameStep
					error={
						usernameError ? (
							<>
								This username is taken. If that’s your account, sign in with its original method and link Discord from
								settings. Otherwise, pick a different one.
							</>
						) : undefined
					}
					onContinue={(username) => {
						if (TAKEN_USERNAMES.has(username.toLowerCase())) {
							setUsernameError(true);
						} else {
							go({ id: 'birthday', flow: step.flow, email: signupEmail });
						}
					}}
					prefillSource={step.flow === 'provider' ? 'Discord' : undefined}
					step={stepMeta}
					value={step.prefill}
				/>
			);
		}

		case 'birthday':
			return (
				<BirthdayStep
					onContinue={() => go({ id: 'agreements', flow: step.flow, email: step.email })}
					step={step.flow === 'provider' ? { current: 3, total: totalSteps } : { current: 2, total: 3 }}
				/>
			);

		case 'agreements':
			return (
				<AgreementsStep
					documents={AGREEMENTS}
					email={step.email}
					onAgree={() => finish('maradraws')}
					step={step.flow === 'provider' ? { current: 4, total: totalSteps } : { current: 3, total: 3 }}
					submitLabel={step.flow === 'email' ? 'Agree and create account' : 'Agree and continue'}
					withEmailOptIn={step.flow === 'email'}
				/>
			);

		case 'challenge':
			return (
				<ChallengeCard
					error={codeError}
					methods={challengeMethods}
					onCode={(_method, code) => {
						if (isBadCode(code)) {
							setCodeError('That code is wrong or expired.');
						} else if (scenario.existing2fa === 'passkey-codes') {
							go({ id: 'done', username: 'mara' });
						} else {
							go({ id: 'nudge', username: 'mara' });
						}
					}}
					onPasskey={() => go({ id: 'done', username: 'mara' })}
					onRecoveryCode={() => go({ id: 'done', username: 'mara' })}
					onResendEmail={() => setCodeError(undefined)}
					signedInWith="Discord"
					username="mara"
				/>
			);

		case 'nudge':
			return (
				<PasskeyNudgeCard
					onLater={() => go({ id: 'done', username: step.username })}
					onSetUp={() => go({ id: 'nudge-name', username: step.username })}
				/>
			);

		case 'nudge-name':
			return (
				<PasskeyNameCard
					defaultName="Chrome on macOS"
					onSave={(name) => go({ id: 'nudge-saved', name, username: step.username })}
				/>
			);

		case 'nudge-saved':
			return <PasskeySavedCard name={step.name} onDone={() => go({ id: 'done', username: step.username })} />;

		case 'done':
			return (
				<AuthCard className="text-center">
					<DialogIcon>
						<PasskeyIcon />
					</DialogIcon>
					<h3 className="m-0 text-[17px] font-bold">Signed in as @{step.username}</h3>
					<p className="text-muted mt-1.5 mb-4 text-[13px]">End of the flow — the host app would take over here.</p>
					<Button className="mx-auto" onPress={() => go({ id: 'signin' })} variant="secondary">
						Restart flow
					</Button>
				</AuthCard>
			);
	}
}
