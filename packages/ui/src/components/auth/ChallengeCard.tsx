import { useState } from 'react';
import { Button as RACButton } from 'react-aria-components';

import { Button } from '../Button.js';
import { CodeInput } from '../CodeInput.js';
import { MailIcon, PasskeyIcon, ShieldCheckIcon } from '../icons/glyphs.js';
import { DialogIcon } from '../Modal.js';
import { SegmentedControl } from '../SegmentedControl.js';
import { AuthCard } from './AuthCard.js';

export type ChallengeMethods = {
	readonly emailCode?: { readonly maskedEmail: string };
	readonly passkey?: boolean;
	readonly totp?: boolean;
};

export type ChallengeCardProps = {
	readonly error?: string;
	readonly methods: ChallengeMethods;
	onCode(method: 'email' | 'totp', code: string): void;
	onPasskey?(): void;
	onRecoveryCode(): void;
	onResendEmail?(): void;
	/** How the first factor happened — tunes the heading copy. */
	readonly signedInWith?: string;
	readonly username: string;
};

/** Second-step verification (design 1f–1o): passkey hero when available, code fallback with a method switcher. */
export function ChallengeCard(props: ChallengeCardProps) {
	const { error, methods, signedInWith, username } = props;
	const codeMethods = [
		...(methods.totp ? (['totp'] as const) : []),
		...(methods.emailCode ? (['email'] as const) : []),
	];
	const [method, setMethod] = useState<'email' | 'totp'>(codeMethods[0] ?? 'totp');
	const [code, setCode] = useState('');
	const hasPasskey = Boolean(methods.passkey);
	const codeLength = method === 'totp' ? 6 : 8;

	const heading = hasPasskey ? 'Confirm it’s you' : method === 'totp' ? 'Check your authenticator' : 'Check your email';
	const sub = hasPasskey ? (
		<>
			You signed in {signedInWith ? `with ${signedInWith} ` : ''}as{' '}
			<b className="text-text font-semibold">@{username}</b>. Any second step you’ve set up works.
		</>
	) : method === 'totp' ? (
		<>
			Signing in as <b className="text-text font-semibold">@{username}</b>. Enter the 6-digit code from your app.
		</>
	) : (
		<>
			We sent an 8-character code to <b className="text-text font-semibold">{methods.emailCode?.maskedEmail}</b>. It
			expires in 10 minutes.
		</>
	);

	const switcher =
		codeMethods.length > 1 ? (
			<SegmentedControl
				aria-label="Verification method"
				className="mb-3.5"
				onChange={(next) => {
					setMethod(next);
					setCode('');
				}}
				options={[
					{ id: 'totp', label: 'Authenticator app' },
					{ id: 'email', label: 'Email me a code' },
				]}
				value={method}
			/>
		) : null;

	const codeEntry = (
		<>
			{switcher}
			<CodeInput
				aria-label={method === 'totp' ? 'Authenticator code' : 'Email code'}
				autoFocus={!hasPasskey}
				format={method === 'totp' ? 'digits' : 'alnum'}
				groupSize={method === 'totp' ? undefined : 4}
				length={codeLength}
				onChange={setCode}
				size={method === 'totp' ? 'md' : 'sm'}
				value={code}
			/>
			{error ? <p className="text-danger mt-2 text-center text-xs font-semibold">{error}</p> : null}
		</>
	);

	return (
		<AuthCard className="max-w-[376px]">
			<DialogIcon>
				<ShieldCheckIcon className="size-[21px]" />
			</DialogIcon>
			<h3 className="m-0 text-center text-[17px] font-bold">{heading}</h3>
			<p className="text-muted mt-1.5 mb-4 text-center text-[13px]">{sub}</p>

			{hasPasskey ? (
				<>
					<Button className="w-full max-sm:h-12" onPress={() => props.onPasskey?.()} size="lg">
						<PasskeyIcon className="size-[17px]" />
						Use your passkey
					</Button>
					{codeMethods.length > 0 ? (
						<>
							<div
								aria-hidden
								className="text-muted my-4 flex items-center gap-2.5 text-[11px] font-bold tracking-wider uppercase"
							>
								<span className="bg-line h-px flex-1" />
								or enter a code
								<span className="bg-line h-px flex-1" />
							</div>
							{codeEntry}
							<Button
								className="mt-3.5 w-full"
								isDisabled={code.length < codeLength}
								onPress={() => props.onCode(method, code)}
								variant="secondary"
							>
								Verify code
							</Button>
						</>
					) : null}
				</>
			) : (
				<>
					{codeEntry}
					<Button
						className="mt-4 w-full max-sm:h-12"
						isDisabled={code.length < codeLength}
						onPress={() => props.onCode(method, code)}
						size="lg"
					>
						Verify
					</Button>
				</>
			)}

			{method === 'email' && props.onResendEmail && !hasPasskey ? (
				<p className="text-muted mt-3 text-center text-[12.5px]">
					Nothing yet?{' '}
					<button
						className="text-accent-ink cursor-pointer border-0 bg-transparent p-0 font-semibold"
						onClick={() => props.onResendEmail?.()}
						type="button"
					>
						Resend email
					</button>
				</p>
			) : null}
			<p className="mt-3.5 text-center">
				<RACButton
					className="text-muted decoration-muted/40 outline-accent cursor-pointer rounded-xs border-0 bg-transparent p-0 text-[12.5px] underline underline-offset-3 outline-0 outline-offset-2 focus-visible:outline-2 [&:focus-visible:not([data-focused])]:outline-2"
					onPress={() => props.onRecoveryCode()}
				>
					Use a recovery code instead
				</RACButton>
			</p>
		</AuthCard>
	);
}
