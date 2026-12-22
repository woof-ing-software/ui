import { useState } from 'react';
import type { ReactNode } from 'react';
import { Button as RACButton } from 'react-aria-components';

import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { Avatar } from '../Avatar.js';
import { Button } from '../Button.js';
import { Checkbox } from '../Checkbox.js';
import { CodeInput } from '../CodeInput.js';
import { AlertTriangleIcon, ArrowRightIcon, CalendarIcon, MailIcon, UserIcon } from '../icons/glyphs.js';
import { InputBox } from '../InputBox.js';
import { DialogIcon } from '../Modal.js';
import { PawIcon } from '../navbar/icons.js';
import { NoticeBox } from '../NoticeBox.js';
import { OrDivider } from '../OrDivider.js';
import { Sheet } from '../Sheet.js';
import { StepIndicator } from '../StepIndicator.js';
import { AuthCard } from './AuthCard.js';
import { CalendarPanel } from './CalendarPanel.js';
import type { CalendarDate, WeekStart } from './CalendarPanel.js';

type StepMeta = { readonly current: number; readonly total: number };

function stepHeader(step?: StepMeta) {
	return step ? <StepIndicator current={step.current} total={step.total} /> : null;
}

function StepTitle({ children, sub }: { readonly children: ReactNode; readonly sub?: ReactNode }) {
	return (
		<>
			<h3 className="m-0 text-[17px] font-bold">{children}</h3>
			{sub ? <p className="text-muted mt-1.5 mb-3.5 text-[13px]">{sub}</p> : null}
		</>
	);
}

/* Step 1 (provider-first): capture an email, or continue without one. */
export function EmailConsentStep(props: {
	onContinue(email: string, marketingOptIn: boolean): void;
	onSkip(): void;
	readonly prefill?: string;
	readonly providerIcon?: ReactNode;
	readonly providerName?: string;
	readonly step?: StepMeta;
}) {
	const { prefill, providerIcon, providerName, step } = props;
	const [email, setEmail] = useState(prefill ?? '');
	const [optIn, setOptIn] = useState(false);

	return (
		<AuthCard>
			{stepHeader(step)}
			<StepTitle sub="For security alerts and account recovery. Anything else is opt-in below.">
				Add an email?
			</StepTitle>
			{prefill && providerName ? (
				<NoticeBox className="mb-3" icon={providerIcon}>
					{providerName} shared this address with us, so we filled it in — edit or clear it.{' '}
					<span className="text-muted">We’ll send a confirmation code before anything is stored.</span>
				</NoticeBox>
			) : null}
			<InputBox
				aria-label="Email"
				onChange={setEmail}
				prefix={<MailIcon className="text-muted size-[15px]" />}
				type="email"
				value={email}
			/>
			<Checkbox className="mt-3" isSelected={optIn} onChange={setOptIn}>
				Also email me woof.ing updates, new content from artists I follow, and recommendations.
			</Checkbox>
			<p className="text-muted mt-2 px-0.5 text-[11px]">
				Optional, nothing pre-checked — change any time in Account → Email &amp; privacy.
			</p>
			<Button className="mt-3.5 w-full" isDisabled={!email} onPress={() => props.onContinue(email, optIn)} size="lg">
				Continue with this email
			</Button>
			<OrDivider className="my-4 text-sm font-extrabold tracking-widest">or</OrDivider>
			<NoticeBox icon={<AlertTriangleIcon className="text-danger" />} tone="danger">
				<b className="block text-[12.5px] font-bold">Without an email on file:</b>
				<span className="text-muted text-[12.5px]">
					· No security or standing notifications.
					<br />· If you lose your only sign-in method, this account can’t be recovered.
				</span>
			</NoticeBox>
			<RACButton
				className="border-danger/40 text-danger outline-danger mt-2.75 h-10 w-full cursor-pointer rounded-full border bg-transparent text-[13px] font-bold outline-0 transition-colors hover:bg-danger/8 focus-visible:outline-2 [&:focus-visible:not([data-focused])]:outline-2"
				onPress={() => props.onSkip()}
			>
				Continue without email
			</RACButton>
		</AuthCard>
	);
}

/* Step 1b / email-first verify: confirm the 8-character code. */
export function EmailCodeStep(props: {
	readonly email: string;
	readonly error?: string;
	readonly message?: ReactNode;
	onBack?(): void;
	onResend(): void;
	onSubmit(code: string): void;
	readonly step?: StepMeta;
	readonly stepLabel?: string;
	readonly submitLabel?: string;
	readonly title?: string;
}) {
	const { email, error, message, step, stepLabel, submitLabel = 'Confirm email', title = 'Check your email' } = props;
	const [code, setCode] = useState('');

	return (
		<AuthCard>
			{step ? (
				stepHeader(step)
			) : stepLabel ? (
				<div className="mb-4 flex items-center gap-2">
					<span className="text-muted text-[10px] font-extrabold tracking-wider uppercase">{stepLabel}</span>
				</div>
			) : null}
			<DialogIcon>
				<MailIcon />
			</DialogIcon>
			<h3 className="m-0 text-center text-[17px] font-bold">{title}</h3>
			<p className="text-muted mt-1.5 mb-4 text-center text-[13px]">
				{message ?? (
					<>
						We sent an 8-character code to <b className="text-text font-semibold">{email}</b>. It expires in 10 minutes
						— nothing is stored until you confirm.
					</>
				)}
			</p>
			<CodeInput
				aria-label="Email code"
				autoFocus
				format="alnum"
				groupSize={4}
				length={8}
				onChange={setCode}
				size="sm"
				value={code}
			/>
			{error ? <p className="text-danger mt-2 text-center text-xs font-semibold">{error}</p> : null}
			<Button className="mt-4 w-full" isDisabled={code.length < 8} onPress={() => props.onSubmit(code)} size="lg">
				{submitLabel}
			</Button>
			<p className="text-muted mt-3 text-center text-[12.5px]">
				Nothing yet?{' '}
				<button
					className="text-accent-ink cursor-pointer border-0 bg-transparent p-0 font-semibold"
					onClick={() => props.onResend()}
					type="button"
				>
					Resend email
				</button>
			</p>
			{props.onBack ? (
				<p className="mt-2.5 text-center">
					<button
						className="text-muted decoration-muted/40 cursor-pointer border-0 bg-transparent p-0 text-[12.5px] underline underline-offset-3"
						onClick={() => props.onBack?.()}
						type="button"
					>
						Use a different address
					</button>
				</p>
			) : null}
		</AuthCard>
	);
}

/* The confirmed address already belongs to an account — offer to link instead (2m). */
export function EmailConflictStep(props: {
	readonly email: string;
	readonly existingSince: string;
	readonly existingUsername: string;
	onKeepNew(): void;
	onLink(): void;
	readonly providerAccount: string;
	readonly providerIcon: ReactNode;
	readonly providerName: string;
}) {
	const { email, existingSince, existingUsername, providerAccount, providerIcon, providerName } = props;
	return (
		<AuthCard>
			<DialogIcon tone="warning">
				<UserIcon />
			</DialogIcon>
			<h3 className="m-0 text-center text-[17px] font-bold">This email already has an account</h3>
			<p className="text-muted mt-1.5 mb-4 text-center text-[13px]">
				<b className="text-text font-semibold">{email}</b> is verified — and it belongs to{' '}
				<b className="text-text font-semibold">@{existingUsername}</b>, created {existingSince}.
			</p>
			<div className="border-line bg-bg mb-3.5 rounded-[14px] border px-4 py-3.5">
				<p className="m-0 mb-2.5 text-[12.5px] leading-normal">
					Instead of a second account, you can add <b className="font-bold">{providerName}</b> — the way you just signed
					in — to <b className="font-bold">@{existingUsername}</b> and use it to log in there from now on.
				</p>
				<div className="border-line bg-surface flex items-center gap-2.5 rounded-[10px] border px-3 py-2.25">
					<span className="shrink-0">{providerIcon}</span>
					<div className="min-w-0 flex-1">
						<b className="block text-[12.5px] font-semibold">
							{providerName} · {providerAccount}
						</b>
						<span className="text-muted text-[11px]">Will become a sign-in method for @{existingUsername}</span>
					</div>
					<ArrowRightIcon className="text-muted size-3.5 shrink-0" />
					<Avatar name={existingUsername} size="md" />
				</div>
			</div>
			<Button className="w-full" onPress={() => props.onLink()} size="lg">
				Link {providerName} to @{existingUsername} and sign in
			</Button>
			<Button className="mt-2 w-full" onPress={() => props.onKeepNew()} variant="secondary">
				Keep making a new account without this email
			</Button>
			<p className="text-muted mt-3 text-center text-[11.5px]">
				Linking asks @{existingUsername}’s usual sign-in to approve first — you won’t lose anything.
			</p>
		</AuthCard>
	);
}

/* Step 2: pick a username (2a/2b/2h). */
export function UsernameStep(props: {
	readonly error?: ReactNode;
	onContinue(username: string): void;
	/** Provider the prefill came from ("Discord") — switches the helper copy. */
	readonly prefillSource?: string;
	readonly step?: StepMeta;
	readonly value?: string;
}) {
	const { error, prefillSource, step, value: initial = '' } = props;
	const [username, setUsername] = useState(initial);
	// remember what was submitted so a collision error clears (and Continue re-enables) on edit (2b)
	const [submitted, setSubmitted] = useState<string | null>(null);
	const isValid = /^[\da-z][\da-z-]{1,31}$/i.test(username);
	const showError = Boolean(error) && username === submitted;

	return (
		<AuthCard>
			{stepHeader(step)}
			<StepTitle
				sub={
					prefillSource
						? `We took this from your ${prefillSource} profile — change it if you like.`
						: 'Your handle across all of woof.ing.'
				}
			>
				Pick your username
			</StepTitle>
			<InputBox
				aria-label="Username"
				onChange={setUsername}
				placeholder="yourname"
				prefix="@"
				tone={showError ? 'danger' : 'default'}
				value={username}
			/>
			{showError ? (
				<p className="text-danger mt-2 px-0.5 text-xs leading-normal">{error}</p>
			) : (
				<p className="text-muted mt-2 px-0.5 text-[11.5px]">2–32 characters · letters, numbers and dashes.</p>
			)}
			<Button
				className="mt-4 w-full"
				isDisabled={!isValid || showError}
				onPress={() => {
					setSubmitted(username);
					props.onContinue(username);
				}}
				size="lg"
			>
				Continue
			</Button>
		</AuthCard>
	);
}

/* Step 3: date of birth, with the kind under-age notice (2c). */
export function BirthdayStep(props: {
	readonly minimumAge?: number;
	onContinue(birthday: CalendarDate): void;
	readonly step?: StepMeta;
	readonly weekStartsOn?: WeekStart;
}) {
	const { minimumAge = 16, step, weekStartsOn } = props;
	const [date, setDate] = useState<CalendarDate | null>(null);
	const [text, setText] = useState('');
	// phones open the calendar as a bottom sheet with bigger touch targets (2j)
	const isMobile = useMediaQuery('(max-width: 639px)');
	const [sheetOpen, setSheetOpen] = useState(false);

	const now = new Date();
	let age: number | null = null;
	if (date) {
		age = now.getFullYear() - date.year;
		if (now.getMonth() + 1 < date.month || (now.getMonth() + 1 === date.month && now.getDate() < date.day)) {
			age -= 1;
		}
	}

	const isUnderage = age !== null && age < minimumAge;
	const pad = (value: number) => String(value).padStart(2, '0');
	const format = (next: CalendarDate) => `${next.year} / ${pad(next.month)} / ${pad(next.day)}`;

	// typed input: digits are progressively formatted as "YYYY / MM / DD" and parsed when complete
	function handleTyped(raw: string) {
		const digits = raw.replaceAll(/\D/g, '').slice(0, 8);
		const parts = [digits.slice(0, 4), digits.slice(4, 6), digits.slice(6, 8)].filter(Boolean);
		setText(parts.join(' / '));
		if (digits.length === 8) {
			const year = Number(digits.slice(0, 4));
			const month = Number(digits.slice(4, 6));
			const day = Number(digits.slice(6, 8));
			const isValid =
				year >= 1_900 &&
				year <= now.getFullYear() &&
				month >= 1 &&
				month <= 12 &&
				day >= 1 &&
				day <= new Date(year, month, 0).getDate();
			setDate(isValid ? { year, month, day } : null);
		} else {
			setDate(null);
		}
	}

	return (
		<AuthCard>
			{stepHeader(step)}
			<StepTitle sub="Only used to check age requirements — never shown to anyone.">When were you born?</StepTitle>
			<InputBox
				aria-label="Date of birth"
				inputClassName="tabular-nums"
				onChange={handleTyped}
				placeholder="YYYY / MM / DD"
				prefix={<CalendarIcon className="text-muted size-[15px]" />}
				tone="active"
				value={text}
			/>
			<p className="text-muted mt-1.5 px-0.5 text-[11px]">
				Year / month / day — type it, or{' '}
				{isMobile ? (
					<button
						className="text-accent-ink cursor-pointer border-0 bg-transparent p-0 text-[11px] font-semibold"
						onClick={() => setSheetOpen(true)}
						type="button"
					>
						pick from the calendar
					</button>
				) : (
					'pick from the calendar'
				)}
				.
			</p>
			{isMobile ? (
				<Sheet aria-label="Pick your date of birth" isOpen={sheetOpen} onOpenChange={setSheetOpen}>
					<div className="px-2.5 pb-2.5">
						<CalendarPanel
							className="w-full border-0 bg-transparent p-0 shadow-none"
							onChange={(next) => {
								setDate(next);
								setText(format(next));
							}}
							size="md"
							value={date ?? { year: 2_000, month: 1, day: 1 }}
							weekStartsOn={weekStartsOn}
						/>
						<Button className="mt-3 h-11.5 w-full" onPress={() => setSheetOpen(false)} size="lg">
							Done
						</Button>
					</div>
				</Sheet>
			) : (
				<CalendarPanel
					className="mx-auto mt-2 w-[252px]"
					onChange={(next) => {
						setDate(next);
						setText(format(next));
					}}
					size="sm"
					value={date ?? { year: 2_000, month: 1, day: 1 }}
					weekStartsOn={weekStartsOn}
				/>
			)}
			{isUnderage ? (
				<NoticeBox className="mt-3.5" icon={<PawIcon className="text-accent-ink size-[18px]" />}>
					<span className="text-[12.5px]">
						woof.ing is for people {minimumAge} and up, so we can’t create your account just yet.{' '}
						<span className="text-muted">We’d love to have you back in a few years.</span>
					</span>
				</NoticeBox>
			) : null}
			<Button
				className="mt-3.5 w-full"
				isDisabled={!date || isUnderage}
				onPress={() => date && props.onContinue(date)}
				size="lg"
			>
				Continue
			</Button>
		</AuthCard>
	);
}

export type AgreementDoc = {
	readonly href?: string;
	readonly id: string;
	readonly label: ReactNode;
	/** Critical notices render as the dashed accent card. */
	readonly notice?: boolean;
};

/* Step 4: the ground rules (2d/2i). */
export function AgreementsStep(props: {
	readonly documents: readonly AgreementDoc[];
	/** Email-first variant: the address already on file, folded into this step. */
	readonly email?: string;
	onAgree(marketingOptIn: boolean): void;
	readonly step?: StepMeta;
	readonly submitLabel?: string;
	readonly withEmailOptIn?: boolean;
}) {
	const { documents, email, step, submitLabel = 'Agree and continue', withEmailOptIn } = props;
	const [checked, setChecked] = useState<ReadonlySet<string>>(new Set());
	const [optIn, setOptIn] = useState(false);
	const allChecked = documents.every((doc) => checked.has(doc.id));

	return (
		<AuthCard>
			{stepHeader(step)}
			<StepTitle sub="Please confirm each one — the links open the full documents.">The ground rules</StepTitle>
			<div className="grid gap-2">
				{documents.map((doc) => (
					<Checkbox
						isSelected={checked.has(doc.id)}
						key={doc.id}
						onChange={(isSelected) => {
							const next = new Set(checked);
							if (isSelected) {
								next.add(doc.id);
							} else {
								next.delete(doc.id);
							}

							setChecked(next);
						}}
						variant={doc.notice ? 'notice' : 'card'}
					>
						{doc.label}
					</Checkbox>
				))}
			</div>
			{documents.some((doc) => doc.notice) ? (
				<p className="text-muted mt-2 px-0.5 text-[11px]">
					Critical notices appear here only when they need your sign-off.
				</p>
			) : null}
			{withEmailOptIn ? (
				<>
					<div className="bg-line my-3 h-px" />
					{email ? (
						<NoticeBox className="mb-2.5" icon={<MailIcon className="text-accent-ink" />}>
							<b className="font-bold">{email}</b> is already on file — we’ll use it for security and account recovery.
						</NoticeBox>
					) : null}
					<Checkbox isSelected={optIn} onChange={setOptIn}>
						Also email me woof.ing updates, new content from artists I follow, and recommendations.
					</Checkbox>
					<p className="text-muted mt-2 px-0.5 text-[11px]">
						You can change this any time in <b className="text-text font-semibold">Account → Email &amp; privacy</b>.
					</p>
				</>
			) : null}
			<Button className="mt-3.5 w-full" isDisabled={!allChecked} onPress={() => props.onAgree(optIn)} size="lg">
				{submitLabel}
			</Button>
		</AuthCard>
	);
}
