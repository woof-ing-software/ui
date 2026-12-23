import { useState } from 'react';
import type { ReactNode } from 'react';
import { Button as RACButton } from 'react-aria-components';

import { Button } from '../Button.js';
import { CodeInput } from '../CodeInput.js';
import {
	AlertTriangleIcon,
	BanIcon,
	CheckIcon,
	ChevronLeftIcon,
	ChevronRightIcon,
	ClockIcon,
	GlobeIcon,
	InfoIcon,
	LockIcon,
	MailIcon,
	PasskeyIcon,
	ShieldCheckIcon,
	ShieldIcon,
	SmartphoneIcon,
	UndoIcon,
} from '../icons/glyphs.js';
import { InputBox } from '../InputBox.js';
import { DialogIcon, Modal, ModalHeading } from '../Modal.js';
import { NoticeBox } from '../NoticeBox.js';
import { SegmentedControl } from '../SegmentedControl.js';
import type { SuspensionTarget } from './context.js';
import { LINK_META } from './provider-meta.js';
import type { CustomDomain, ProfileLinkKind, StepUpMethod } from './types.js';

/** 44px touch targets inside phone sheets (13a). */
const SHEET_TALL = 'max-sm:h-11';

const STEP_UP_LABELS: Record<StepUpMethod, string> = {
	passkey: 'Passkey',
	totp: 'Authenticator code',
	email: 'Email code',
};

export type StepUpDialogProps = {
	/** Confirm button label on code panes — defaults to "Confirm" (8c uses "Turn off"). */
	readonly confirmLabel?: ReactNode;
	readonly confirmTone?: 'accent' | 'danger';
	readonly isOpen: boolean;
	/** Masked address for the email-code row — e.g. "m•••@gmail.com". */
	readonly maskedEmail?: string;
	onCancel(): void;
	onVerify(method: StepUpMethod, code?: string): void;
	/** Available factors, strongest first — e.g. removing TOTP never offers TOTP. */
	readonly options: readonly StepUpMethod[];
	/** "Signing out Firefox · Windows needs a quick check." … */
	readonly reason: ReactNode;
	readonly recoveryFallback?: boolean;
	/** Short subject used as the method-pane title — e.g. "Becoming @maradraws" (15b). */
	readonly subject?: ReactNode;
};

/**
 * Step-up 2FA check before sensitive actions. With several factors it opens as a method
 * picker list — one row per method, tapping opens that method's pane with a back arrow
 * (design 14b / 15a / 15b); a single factor jumps straight to its pane (8c).
 */
export function StepUpDialog(props: StepUpDialogProps) {
	const { confirmLabel = 'Confirm', confirmTone = 'accent', isOpen, maskedEmail, options, reason, subject } = props;
	const hasPicker = options.length > 1;
	const [method, setMethod] = useState<StepUpMethod | null>(hasPicker ? null : (options[0] ?? null));
	const [code, setCode] = useState('');
	const active = method && options.includes(method) ? method : hasPicker ? null : (options[0] ?? null);
	const codeLength = active === 'totp' ? 6 : 8;

	const recoveryLink =
		props.recoveryFallback === false ? null : (
			<p className="mt-3.5 mb-0 text-center text-[11.5px]">
				<span className="text-muted">Locked out? </span>
				<button
					className="text-accent-text cursor-pointer border-0 bg-transparent p-0 text-[11.5px] font-semibold"
					onClick={() => props.onVerify(active ?? options[0] ?? 'email', 'recovery')}
					type="button"
				>
					Use a recovery code
				</button>
			</p>
		);

	const methodRow = (option: StepUpMethod) => {
		const meta: Record<StepUpMethod, { icon: ReactNode; sub: string }> = {
			passkey: { icon: <PasskeyIcon className="size-4" />, sub: 'Face, fingerprint or device PIN' },
			totp: { icon: <SmartphoneIcon className="size-4" />, sub: '6-digit code from your app' },
			email: {
				icon: <MailIcon className="size-4" />,
				sub: maskedEmail ? `Sent to ${maskedEmail}` : 'Sent to your email',
			},
		};
		const isPasskey = option === 'passkey';
		return (
			<button
				className="border-line hover:bg-text/4 flex w-full cursor-pointer items-center gap-3 border-0 border-t bg-transparent px-3.25 py-2.75 text-left first:border-t-0"
				key={option}
				onClick={() => {
					setCode('');
					setMethod(option);
				}}
				type="button"
			>
				<span
					className={
						isPasskey
							? 'bg-accent/14 text-accent-ink grid size-8 shrink-0 place-items-center rounded-[9px]'
							: 'bg-text/7 text-muted grid size-8 shrink-0 place-items-center rounded-[9px]'
					}
				>
					{meta[option].icon}
				</span>
				<span className="min-w-0 flex-1">
					<span className="flex items-center gap-1.75">
						<b className="text-[13px] font-semibold">{STEP_UP_LABELS[option]}</b>
						{isPasskey ? (
							<span className="text-accent-text bg-accent/16 rounded-full px-1.75 py-0.5 text-[8.5px] font-extrabold tracking-wider">
								FASTEST
							</span>
						) : null}
					</span>
					<span className="text-muted block text-[11px]">{meta[option].sub}</span>
				</span>
				<ChevronRightIcon className="text-muted size-3.5 shrink-0" />
			</button>
		);
	};

	return (
		<Modal isOpen={isOpen} onOpenChange={(open) => !open && props.onCancel()} size="sm">
			{active === null ? (
				<>
					<DialogIcon>
						<ShieldCheckIcon className="size-[19px]" />
					</DialogIcon>
					<ModalHeading className="text-center">Confirm it’s you</ModalHeading>
					<p className="text-muted mt-1 mb-3.5 text-center text-[12.5px]">{reason} Pick a method:</p>
					<div className="border-line bg-bg overflow-hidden rounded-xl border">{options.map(methodRow)}</div>
					{recoveryLink}
					<Button className={`mt-3.5 w-full ${SHEET_TALL}`} onPress={() => props.onCancel()} variant="secondary">
						Cancel
					</Button>
				</>
			) : (
				<>
					{hasPicker ? (
						<div className="mb-2.5 flex items-center gap-2.25">
							<RACButton
								aria-label="Back to method list"
								className="border-line text-muted hover:text-text grid size-7.5 cursor-pointer place-items-center rounded-full border bg-transparent transition-colors"
								onPress={() => {
									setCode('');
									setMethod(null);
								}}
							>
								<ChevronLeftIcon className="size-[15px]" />
							</RACButton>
							<span className="text-muted text-[11.5px] font-semibold">{STEP_UP_LABELS[active]}</span>
						</div>
					) : (
						<DialogIcon>
							<ShieldCheckIcon className="size-[19px]" />
						</DialogIcon>
					)}
					<ModalHeading className="text-center text-[16.5px]">{subject ?? 'Confirm it’s you'}</ModalHeading>
					<p className="text-muted mt-1 mb-3.5 text-center text-[12.5px]">
						{active === 'passkey'
							? subject
								? 'Confirm with your face, fingerprint or device PIN.'
								: reason
							: active === 'totp'
								? 'Enter the 6-digit code from your app.'
								: `Enter the 8-character code we sent to ${maskedEmail ?? 'your email'}.`}
					</p>

					{active === 'passkey' ? (
						<>
							<Button className="h-11 w-full" onPress={() => props.onVerify('passkey')} size="lg">
								<PasskeyIcon className="size-[17px]" />
								Use your passkey
							</Button>
							{recoveryLink}
							<Button className={`mt-3 w-full ${SHEET_TALL}`} onPress={() => props.onCancel()} variant="secondary">
								Cancel
							</Button>
						</>
					) : (
						<>
							<CodeInput
								aria-label={STEP_UP_LABELS[active]}
								autoFocus
								format={active === 'totp' ? 'digits' : 'alnum'}
								groupSize={active === 'totp' ? undefined : 4}
								length={codeLength}
								onChange={setCode}
								size="sm"
								value={code}
							/>
							{recoveryLink}
							<Button
								className={`mt-3.5 w-full ${SHEET_TALL}`}
								isDisabled={code.length < codeLength}
								onPress={() => props.onVerify(active, code)}
								variant={confirmTone === 'danger' ? 'destructive' : 'primary'}
							>
								{confirmLabel}
							</Button>
							<Button className={`mt-2.5 w-full ${SHEET_TALL}`} onPress={() => props.onCancel()} variant="secondary">
								Cancel
							</Button>
						</>
					)}
				</>
			)}
		</Modal>
	);
}

/** New recovery codes, shown exactly once (design 1j). */
export function RecoveryCodesDialog(props: {
	readonly codes: readonly string[];
	readonly isOpen: boolean;
	onDone(): void;
}) {
	const { codes, isOpen } = props;
	const [copied, setCopied] = useState(false);

	return (
		<Modal isDismissable={false} isOpen={isOpen} size="lg">
			<ModalHeading>Your new recovery codes</ModalHeading>
			<NoticeBox className="mt-3 mb-3.5" icon={<AlertTriangleIcon className="text-danger" />} tone="danger">
				<b className="text-[12.5px] font-bold">Save these now — you won’t see them again.</b>
				<br />
				<span className="text-muted text-[12.5px]">Each code works once. Your old codes have stopped working.</span>
			</NoticeBox>
			<div className="grid grid-cols-2 gap-1.75 font-mono text-[13px] font-semibold tracking-wide">
				{codes.map((code) => (
					<div className="border-line bg-bg rounded-lg border p-2 text-center" key={code}>
						{code}
					</div>
				))}
			</div>
			<div className="mt-3.5 flex items-center gap-2">
				<Button
					className={SHEET_TALL}
					onPress={() => {
						void navigator.clipboard?.writeText(codes.join('\n'));
						setCopied(true);
					}}
					size="sm"
					variant="secondary"
				>
					{copied ? 'Copied' : 'Copy'}
				</Button>
				<Button
					className={SHEET_TALL}
					onPress={() => {
						const blob = new Blob([codes.join('\n')], { type: 'text/plain' });
						const link = document.createElement('a');
						link.href = URL.createObjectURL(blob);
						link.download = 'woofing-recovery-codes.txt';
						link.click();
						URL.revokeObjectURL(link.href);
					}}
					size="sm"
					variant="secondary"
				>
					Download .txt
				</Button>
				<span className="flex-1" />
				<Button className={SHEET_TALL} onPress={() => props.onDone()} size="sm">
					Done
				</Button>
			</div>
		</Modal>
	);
}

export type ConfirmDialogProps = {
	readonly body: ReactNode;
	readonly cancelLabel?: string;
	readonly confirmLabel: ReactNode;
	readonly footnote?: ReactNode;
	readonly icon?: ReactNode;
	readonly iconTone?: 'accent' | 'danger' | 'success' | 'warning';
	readonly isOpen: boolean;
	onCancel(): void;
	onConfirm(): void;
	readonly title: ReactNode;
	readonly tone?: 'accent' | 'danger';
};

/** Two-button confirmation (log out, unfollow, TOTP off warning, revert username…). */
export function ConfirmDialog(props: ConfirmDialogProps) {
	const {
		body,
		cancelLabel = 'Cancel',
		confirmLabel,
		footnote,
		icon,
		iconTone = 'accent',
		isOpen,
		title,
		tone = 'accent',
	} = props;
	return (
		<Modal isOpen={isOpen} onOpenChange={(open) => !open && props.onCancel()} size="sm">
			{icon ? <DialogIcon tone={iconTone}>{icon}</DialogIcon> : null}
			<ModalHeading className="text-center">{title}</ModalHeading>
			<div className="text-muted mt-1 text-center text-[12.5px] leading-normal">{body}</div>
			<div className="mt-4 flex gap-2">
				<Button className={`flex-1 ${SHEET_TALL}`} onPress={() => props.onCancel()} variant="secondary">
					{cancelLabel}
				</Button>
				<Button
					className={`flex-1 ${SHEET_TALL}`}
					onPress={() => props.onConfirm()}
					variant={tone === 'danger' ? 'destructive' : 'primary'}
				>
					{confirmLabel}
				</Button>
			</div>
			{footnote ? <p className="text-muted mt-3 text-center text-[11.5px]">{footnote}</p> : null}
		</Modal>
	);
}

/** Success confirmation (rename saved, …). */
export function SuccessDialog(props: {
	readonly body: ReactNode;
	readonly isOpen: boolean;
	onDone(): void;
	readonly title: ReactNode;
}) {
	const { body, isOpen, title } = props;
	return (
		<Modal isOpen={isOpen} onOpenChange={(open) => !open && props.onDone()} size="sm">
			<div className="text-center">
				<DialogIcon tone="success">
					<CheckIcon className="size-[22px]" />
				</DialogIcon>
				<ModalHeading className="text-center">{title}</ModalHeading>
				<p className="text-muted mt-1.5 text-[12.5px]">{body}</p>
				<Button className={`mx-auto mt-4 ${SHEET_TALL}`} onPress={() => props.onDone()} variant="secondary">
					Done
				</Button>
			</div>
		</Modal>
	);
}

/** Change-username step 1: pick the new name (3a). */
export function ChangeUsernameDialog(props: {
	checkAvailability(name: string): boolean;
	readonly currentUsername: string;
	readonly isOpen: boolean;
	onCancel(): void;
	onContinue(name: string): void;
}) {
	const { currentUsername, isOpen } = props;
	const [name, setName] = useState('');
	const isValid = /^[\da-z][\da-z-]{1,31}$/i.test(name) && name !== currentUsername;
	const isAvailable = isValid && props.checkAvailability(name);

	return (
		<Modal isOpen={isOpen} onOpenChange={(open) => !open && props.onCancel()} size="sm">
			<ModalHeading>Change your username</ModalHeading>
			<p className="text-muted mt-1 mb-3.5 text-[12.5px]">
				You’re <b className="text-text font-semibold">@{currentUsername}</b> today. One rename every 30 days — make it
				count.
			</p>
			<InputBox aria-label="New username" autoFocus onChange={setName} prefix="@" tone="active" value={name} />
			{isValid ? (
				isAvailable ? (
					<p className="text-success mt-2 flex items-center gap-1.5 px-0.5 text-xs">
						<CheckIcon className="size-3.25" />@{name} is available.
					</p>
				) : (
					<p className="text-danger mt-2 px-0.5 text-xs">@{name} is taken.</p>
				)
			) : null}
			<div className="mt-4 flex gap-2">
				<Button className={`flex-1 ${SHEET_TALL}`} onPress={() => props.onCancel()} variant="secondary">
					Cancel
				</Button>
				<Button className={`flex-1 ${SHEET_TALL}`} isDisabled={!isAvailable} onPress={() => props.onContinue(name)}>
					Continue
				</Button>
			</div>
		</Modal>
	);
}

/** Change-username step 2: what a rename means (3d). */
export function RenameMeaningDialog(props: {
	readonly currentUsername: string;
	readonly isOpen: boolean;
	readonly newUsername: string;
	onBack(): void;
	onContinue(): void;
}) {
	const { currentUsername, isOpen, newUsername } = props;
	const points = [
		{
			icon: <ClockIcon className="text-muted size-3.5" />,
			text: (
				<>
					You can only change your username <b className="font-bold">once every 30 days</b>.
				</>
			),
		},
		{
			icon: <UndoIcon className="text-muted size-3.5" />,
			text: (
				<>
					<b className="font-bold">@{currentUsername} stays yours for 90 days</b>: you can go back to it, and nobody
					else can take it.
				</>
			),
		},
		{
			icon: <LockIcon className="text-muted size-3.5" />,
			text: (
				<>
					Meanwhile, <b className="font-bold">@{currentUsername} stays locked</b> and redirects to your profile.
				</>
			),
		},
		{
			icon: <AlertTriangleIcon className="text-warning size-3.5" />,
			text: (
				<>
					After 90 days, <b className="font-bold">@{currentUsername} can be claimed by anyone</b>.
				</>
			),
		},
	];

	return (
		<Modal isOpen={isOpen} onOpenChange={(open) => !open && props.onBack()} size="md">
			<ModalHeading>Before you become @{newUsername}</ModalHeading>
			<div className="mt-3 grid gap-2.25">
				{points.map((point, index) => (
					<div className="flex items-start gap-2.25" key={index}>
						<span className="mt-0.5 shrink-0">{point.icon}</span>
						<p className="m-0 text-[12.5px]">{point.text}</p>
					</div>
				))}
			</div>
			<div className="mt-4.5 flex gap-2">
				<Button className={`flex-1 ${SHEET_TALL}`} onPress={() => props.onBack()} variant="secondary">
					Go back
				</Button>
				<Button className={`flex-1 ${SHEET_TALL}`} onPress={() => props.onContinue()}>
					I understand
				</Button>
			</div>
		</Modal>
	);
}

/** "See reason" for a suspended profile link or custom domain (12a / 12b). */
export function SuspensionReasonDialog(props: {
	readonly isOpen: boolean;
	onAppeal(): void;
	onClose(): void;
	onStanding?(): void;
	readonly target: SuspensionTarget;
}) {
	const { isOpen, target } = props;
	const suspension = target.type === 'domain' ? target.domain.suspension : target.link.suspension;
	const name = target.type === 'domain' ? target.domain.domain : (target.link.url ?? '');
	if (!suspension) {
		return null;
	}

	return (
		<Modal isOpen={isOpen} onOpenChange={(open) => !open && props.onClose()} size="md">
			<div className="mb-3 flex items-center gap-2.75">
				<span className="bg-danger/14 text-danger grid size-9 shrink-0 place-items-center rounded-[10px]">
					<BanIcon className="size-[17px]" />
				</span>
				<div>
					<ModalHeading>Suspended from your profile</ModalHeading>
					<span className="text-muted text-[11.5px]">
						{target.type === 'domain' ? 'Custom domain' : 'Profile link'}
					</span>
				</div>
			</div>
			<div className="border-line bg-bg mb-3 flex items-center gap-2.5 rounded-[10px] border px-3 py-2.25">
				{target.type === 'domain' ? (
					<GlobeIcon className="text-muted size-3.5 shrink-0" />
				) : (
					<span
						className={`grid size-6 shrink-0 place-items-center rounded-[7px] ${LINK_META[target.link.kind].tint} [&_svg]:size-3.25`}
					>
						{LINK_META[target.link.kind].icon}
					</span>
				)}
				<b className="min-w-0 flex-1 truncate text-[13px] font-semibold line-through [text-decoration-color:color-mix(in_srgb,var(--danger)_60%,transparent)]">
					{name}
				</b>
				<span className="text-danger shrink-0 rounded-full border px-1.75 py-0.5 text-[9px] font-extrabold tracking-wider [border-color:color-mix(in_srgb,var(--danger)_40%,transparent)]">
					HIDDEN
				</span>
			</div>
			<span className="text-muted mb-1 block text-[9.5px] font-extrabold tracking-wider uppercase">Reason</span>
			<p className="m-0 mb-3 text-[13px] leading-normal">{suspension.reason}</p>
			<div className="border-line grid grid-cols-2 gap-2 border-t pt-2.5 pb-3">
				<div>
					<span className="text-muted block text-[8.5px] font-extrabold tracking-wider">ISSUED</span>
					<b className="text-[11.5px] font-semibold">{suspension.issuedAt}</b>
				</div>
				<div>
					<span className="text-muted block text-[8.5px] font-extrabold tracking-wider">REF</span>
					<b className="font-mono text-[11.5px] font-semibold">{suspension.reference}</b>
				</div>
			</div>
			<p className="text-muted m-0 mb-3.5 text-[11.5px] leading-normal">
				Only you can see it while it’s hidden. This doesn’t affect your{' '}
				<button
					className="text-accent-text cursor-pointer border-0 bg-transparent p-0 text-[11.5px] font-semibold"
					onClick={() => props.onStanding?.()}
					type="button"
				>
					account standing
				</button>{' '}
				— if your appeal is approved, it reappears automatically.
			</p>
			<div className="flex gap-2.25">
				<Button className={`flex-1 ${SHEET_TALL}`} onPress={() => props.onClose()} variant="secondary">
					Close
				</Button>
				{suspension.appeal === 'pending' ? (
					<Button className={`flex-1 ${SHEET_TALL}`} isDisabled variant="secondary">
						<ClockIcon className="size-3.25" />
						Appeal pending
					</Button>
				) : (
					<Button className={`flex-1 ${SHEET_TALL}`} onPress={() => props.onAppeal()}>
						Appeal…
					</Button>
				)}
			</div>
		</Modal>
	);
}

/** Add a profile link, already platform-specific (3h). */
export function AddProfileLinkDialog(props: {
	readonly isOpen: boolean;
	readonly kind: ProfileLinkKind;
	onAdd(url: string): void;
	onCancel(): void;
}) {
	const { isOpen, kind } = props;
	const meta = LINK_META[kind];
	const [handle, setHandle] = useState('');
	// paste the full URL or just the handle — strip everything up to the platform path
	const cleaned = handle
		.replace(/^https?:\/\//i, '')
		.replace(new RegExp(`^(?:www\\.)?${meta.prefix.replaceAll('.', String.raw`\.`)}`, 'i'), '')
		.replace(/^\/+/, '')
		.trim();

	return (
		<Modal isOpen={isOpen} onOpenChange={(open) => !open && props.onCancel()} size="md">
			<div className="mb-3 flex items-center gap-2.75">
				<span className={`grid size-9 shrink-0 place-items-center rounded-[10px] ${meta.tint} [&_svg]:size-[18px]`}>
					{meta.icon}
				</span>
				<div>
					<ModalHeading>Add your {meta.name}</ModalHeading>
					<p className="text-muted m-0 mt-0.5 text-xs">Shown on your public profile.</p>
				</div>
			</div>
			<span className="text-muted mb-1.5 block text-[11px] font-extrabold tracking-wide uppercase">
				Your {meta.name} page
			</span>
			<InputBox
				aria-label={`Your ${meta.name} page`}
				autoFocus
				inputClassName="py-2.5 text-[13.5px]"
				onChange={setHandle}
				prefix={<span className="text-muted text-[13.5px]">{meta.prefix}</span>}
				tone="active"
				value={handle}
			/>
			<p className="text-muted mt-1.75 px-0.5 text-[11.5px]">
				Paste the full URL or just the handle — we’ll tidy it up.
			</p>
			<div className="mt-4 flex gap-2.25">
				<Button className={`flex-1 ${SHEET_TALL}`} onPress={() => props.onCancel()} variant="secondary">
					Cancel
				</Button>
				<Button
					className={`flex-1 ${SHEET_TALL}`}
					isDisabled={cleaned.length === 0}
					onPress={() => props.onAdd(`${meta.prefix}${cleaned}`)}
				>
					Add link
				</Button>
			</div>
		</Modal>
	);
}

/** Add a custom domain — step 1, enter the domain (3i). */
export function AddDomainDialog(props: {
	readonly isOpen: boolean;
	onCancel(): void;
	onContinue(domain: string): void;
}) {
	const { isOpen } = props;
	const [domain, setDomain] = useState('');
	const isValid = /^(?!-)[\da-z-]+(?<!-)(?:\.(?!-)[\da-z-]+(?<!-))+$/i.test(domain.trim());

	return (
		<Modal isOpen={isOpen} onOpenChange={(open) => !open && props.onCancel()} size="md">
			<ModalHeading>Add a custom domain</ModalHeading>
			<p className="text-muted mt-1 mb-3.5 text-[12.5px]">
				A domain you own, shown on your profile once verified. You’ll prove ownership in the next step.
			</p>
			<span className="text-muted mb-1.5 block text-[11px] font-extrabold tracking-wide uppercase">Domain</span>
			<InputBox
				aria-label="Domain"
				autoFocus
				inputClassName="py-2.5 text-[13.5px]"
				onChange={setDomain}
				placeholder="art.example.com"
				tone="active"
				value={domain}
			/>
			<p className="text-muted mt-1.75 px-0.5 text-[11.5px]">Subdomains are fine — no paths or protocols.</p>
			<div className="mt-4 flex gap-2.25">
				<Button className={`flex-1 ${SHEET_TALL}`} onPress={() => props.onCancel()} variant="secondary">
					Cancel
				</Button>
				<Button
					className={`flex-1 ${SHEET_TALL}`}
					isDisabled={!isValid}
					onPress={() => props.onContinue(domain.trim().toLowerCase())}
				>
					Continue
				</Button>
			</div>
		</Modal>
	);
}

function CopyRow({ label, value }: { readonly label: string; readonly value: string }) {
	const [copied, setCopied] = useState(false);
	return (
		<div className="mb-2.5 last:mb-0">
			<span className="text-muted mb-1.25 block text-[11px] font-extrabold tracking-wide uppercase">{label}</span>
			<div className="border-line bg-bg flex items-center gap-2 rounded-[10px] border py-1 pr-1 pl-3">
				<span className="min-w-0 flex-1 truncate font-mono text-[12.5px]">{value}</span>
				<RACButton
					className="border-line bg-surface-2 text-text shrink-0 cursor-pointer rounded-lg border px-3.25 py-1.5 text-[11.5px] font-semibold transition-colors hover:bg-surface-2/70"
					onPress={() => {
						void navigator.clipboard?.writeText(value);
						setCopied(true);
					}}
				>
					{copied ? 'Copied' : 'Copy'}
				</RACButton>
			</div>
		</div>
	);
}

/** Verify a custom domain — DNS TXT / HTTPS file switcher (3j). */
export function VerifyDomainDialog(props: {
	readonly domain: CustomDomain;
	readonly isOpen: boolean;
	onBack?(): void;
	onCancel(): void;
	onVerify(): void;
}) {
	const { domain, isOpen } = props;
	const [method, setMethod] = useState<'dns' | 'https-file'>(domain.method === 'https-file' ? 'https-file' : 'dns');
	const recordName = domain.verification?.recordName ?? `_woofing.${domain.domain}`;
	const recordValue = domain.verification?.recordValue ?? 'woofing-domain=…';

	return (
		<Modal isOpen={isOpen} onOpenChange={(open) => !open && props.onCancel()} size="lg">
			<ModalHeading>Verify {domain.domain}</ModalHeading>
			<SegmentedControl<'dns' | 'https-file'>
				aria-label="Verification method"
				className="mt-3 mb-3.5"
				onChange={setMethod}
				options={[
					{ id: 'dns', label: 'DNS record (TXT)' },
					{ id: 'https-file', label: 'HTTPS file' },
				]}
				value={method}
			/>
			{method === 'dns' ? (
				<>
					<ol className="text-muted mt-0 mb-3 grid list-decimal gap-1 pl-5 text-[12.5px]">
						<li>Sign in to your domain name provider</li>
						<li className="text-text">Create a new DNS record:</li>
					</ol>
					<CopyRow label="Name" value={recordName} />
					<CopyRow label="Type" value="TXT" />
					<CopyRow label="Content" value={recordValue} />
					<NoticeBox className="mt-3" icon={<InfoIcon className="text-accent-ink" />}>
						<span className="text-muted text-xs">It may take a few minutes for the DNS record to propagate.</span>
					</NoticeBox>
				</>
			) : (
				<>
					<ol className="text-muted mt-0 mb-3 grid list-decimal gap-1 pl-5 text-[12.5px]">
						<li>Create a plain-text file on your site</li>
						<li className="text-text">Serve it over HTTPS at this exact path:</li>
					</ol>
					<CopyRow label="URL" value={`https://${domain.domain}/.well-known/woofing-domain.txt`} />
					<CopyRow label="Content" value={recordValue} />
					<NoticeBox className="mt-3" icon={<InfoIcon className="text-accent-ink" />}>
						<span className="text-muted text-xs">The file must be reachable without redirects.</span>
					</NoticeBox>
				</>
			)}
			<div className="mt-4 flex items-center gap-2.25">
				{props.onBack ? (
					<button
						className="text-muted decoration-muted/40 hover:text-text cursor-pointer border-0 bg-transparent p-0 text-[12.5px] font-semibold underline underline-offset-3"
						onClick={() => props.onBack?.()}
						type="button"
					>
						Back
					</button>
				) : null}
				<span className="flex-1" />
				<Button className={`px-5.5 ${SHEET_TALL}`} onPress={() => props.onVerify()}>
					Verify
				</Button>
			</div>
		</Modal>
	);
}

/** Flagged accounts (staff, active moderation) can't turn 2FA off (8e). */
export function TotpRequiredDialog(props: { readonly isOpen: boolean; onClose(): void; readonly requiredBy: string }) {
	const { isOpen, requiredBy } = props;
	return (
		<Modal isOpen={isOpen} onOpenChange={(open) => !open && props.onClose()} size="sm">
			<DialogIcon className="bg-text/7 text-muted">
				<LockIcon className="size-[18px]" />
			</DialogIcon>
			<ModalHeading className="text-center">2FA is required on this account</ModalHeading>
			<p className="text-muted mt-1 text-center text-[12.5px]">
				Your account has a role that requires two-factor authentication, so the authenticator can’t be turned off. You
				can still add or rename passkeys, or replace the authenticator app.
			</p>
			<div className="border-line bg-bg mt-3 flex items-center gap-2.5 rounded-xl border px-3.25 py-2.5">
				<ShieldIcon className="text-accent-text size-[15px] shrink-0 [--accent:var(--accent-moderation)]" />
				<span className="text-muted text-xs">
					Required because: <b className="text-text font-semibold">{requiredBy}</b>
				</span>
			</div>
			<Button className={`mt-3.5 w-full ${SHEET_TALL}`} onPress={() => props.onClose()} variant="secondary">
				Got it
			</Button>
			<p className="mt-2.75 mb-0 text-center">
				<a
					className="text-muted decoration-muted/40 text-[11.5px] underline underline-offset-3"
					href="https://woof.ing/help/2fa-required"
					rel="noreferrer"
					target="_blank"
				>
					Why is this required?
				</a>
			</p>
		</Modal>
	);
}

/** Bottom "unsaved changes" bar pinned to the panel (4b). Turns red when a navigation was blocked;
    slides in on mount and back out when `isExiting` (parent unmounts it via onExited). */
export function UnsavedBar(props: {
	readonly attention?: boolean;
	readonly isExiting?: boolean;
	onExited?(): void;
	onReset(): void;
	onSave(): void;
}) {
	const base =
		'absolute inset-x-6 bottom-5 z-10 flex items-center gap-2.5 rounded-full border py-2 pr-2 pl-4.5 shadow-[0_18px_40px_rgba(0,0,0,0.5)] max-md:inset-x-3.5 max-md:bottom-3.5';
	const tone = props.attention
		? '[border-color:color-mix(in_srgb,var(--danger)_55%,var(--line))] [background:color-mix(in_srgb,var(--danger)_14%,var(--surface-2))]'
		: 'bg-surface-2 border-line';
	const motion = props.isExiting
		? 'animate-out fade-out slide-out-to-bottom-3 fill-mode-forwards duration-200 ease-in'
		: 'animate-in fade-in slide-in-from-bottom-3 duration-250 ease-out';
	return (
		<div
			className={`${base} ${tone} ${motion}`}
			onAnimationEnd={props.isExiting ? () => props.onExited?.() : undefined}
		>
			<span
				className={props.attention ? 'text-danger flex-1 text-[13px] font-bold' : 'flex-1 text-[13px] font-semibold'}
			>
				Careful — you have unsaved changes.
			</span>
			<button
				className="text-muted decoration-muted/40 hover:text-text cursor-pointer border-0 bg-transparent text-[12.5px] font-semibold underline underline-offset-3"
				onClick={() => props.onReset()}
				type="button"
			>
				Reset
			</button>
			<button
				className="bg-success cursor-pointer rounded-full border-0 px-5 py-2.25 text-[13px] font-bold text-bg transition-[filter] hover:brightness-105"
				onClick={() => props.onSave()}
				type="button"
			>
				Save changes
			</button>
		</div>
	);
}
