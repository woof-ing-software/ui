import { SegmentedControl, Wordmark } from '@woofing/ui';
import { useEffect, useState } from 'react';

import { AccountDemo } from './AccountDemo.js';
import { AuthFlowDemo } from './AuthFlowDemo.js';
import type { AuthScenario } from './AuthFlowDemo.js';

const THEMES = ['dark', 'light', 'black'] as const;
const ACCENTS = ['community', 'art-corner', 'blog', 'support', 'moderation'] as const;

export function App() {
	const [mode, setMode] = useState<'account' | 'auth'>('auth');
	const [theme, setTheme] = useState<(typeof THEMES)[number]>('dark');
	const [accent, setAccent] = useState<(typeof ACCENTS)[number]>('community');
	const [scenario, setScenario] = useState<AuthScenario>({
		lastUsed: 'none',
		existing2fa: 'totp-email',
		emailOwner: 'new',
	});
	const [flowKey, setFlowKey] = useState(0);

	useEffect(() => {
		document.documentElement.dataset.theme = theme;
		document.documentElement.dataset.accent = accent;
	}, [theme, accent]);

	return (
		<div className="min-h-dvh">
			<header className="border-line bg-surface/80 sticky top-0 z-50 flex flex-wrap items-center gap-3 border-b px-4 py-2 backdrop-blur">
				<Wordmark size="sm" />
				<span className="text-muted text-xs font-bold tracking-wider uppercase">flows</span>
				<SegmentedControl<'account' | 'auth'>
					aria-label="Playground"
					className="w-[220px]"
					onChange={setMode}
					options={[
						{ id: 'auth', label: 'Auth flow' },
						{ id: 'account', label: 'Account panel' },
					]}
					value={mode}
				/>
				<span className="flex-1" />
				<SegmentedControl<(typeof THEMES)[number]>
					aria-label="Theme"
					className="w-[190px]"
					onChange={setTheme}
					options={THEMES.map((id) => ({ id, label: id }))}
					value={theme}
				/>
				<div className="flex gap-1">
					{ACCENTS.map((id) => (
						<button
							aria-label={`Accent ${id}`}
							className={`size-5.5 cursor-pointer rounded-full border-2 ${accent === id ? 'border-text' : 'border-transparent'}`}
							key={id}
							onClick={() => setAccent(id)}
							style={{ background: `var(--accent-${id})` }}
							type="button"
						/>
					))}
				</div>
			</header>

			{mode === 'auth' ? (
				<div className="flex flex-wrap items-start gap-6 p-5 sm:flex-nowrap">
					<aside className="border-line bg-surface w-full shrink-0 rounded-2xl border p-4 sm:w-[250px]">
						<h2 className="text-muted m-0 mb-3 text-[10.5px] font-extrabold tracking-wider uppercase">Scenario</h2>
						<ScenarioGroup
							label="This device last used"
							onChange={(lastUsed) =>
								setScenario((current) => ({ ...current, lastUsed: lastUsed as AuthScenario['lastUsed'] }))
							}
							options={[
								['none', 'Nothing — first visit'],
								['passkey', 'A passkey'],
								['discord', 'Discord'],
								['email', 'Email'],
							]}
							value={scenario.lastUsed}
						/>
						<ScenarioGroup
							label="@mara’s 2FA"
							onChange={(existing2fa) =>
								setScenario((current) => ({ ...current, existing2fa: existing2fa as AuthScenario['existing2fa'] }))
							}
							options={[
								['none', 'None'],
								['totp', 'Authenticator only'],
								['totp-email', 'Authenticator + email'],
								['passkey-codes', 'Passkey + both codes'],
							]}
							value={scenario.existing2fa}
						/>
						<ScenarioGroup
							label="Verified email belongs to"
							onChange={(emailOwner) =>
								setScenario((current) => ({ ...current, emailOwner: emailOwner as AuthScenario['emailOwner'] }))
							}
							options={[
								['new', 'Nobody — new account'],
								['existing', '@mara — signs you in'],
								['conflict', '@mara — during provider sign-up'],
							]}
							value={scenario.emailOwner}
						/>
						<div className="border-line text-muted mt-3 grid gap-1.5 border-t pt-3 text-[11.5px]">
							<p className="m-0">Any code works; an all-zeros code shows the error state.</p>
							<p className="m-0">@mara, @ranger and @admin are taken usernames.</p>
							<p className="m-0">A birthday under 16 shows the under-age notice.</p>
						</div>
						<button
							className="border-line text-muted hover:text-text mt-3 w-full cursor-pointer rounded-full border bg-transparent py-1.5 text-xs font-bold"
							onClick={() => setFlowKey((key) => key + 1)}
							type="button"
						>
							Restart flow
						</button>
					</aside>
					<main className="grid min-h-[70dvh] flex-1 place-items-center py-6">
						<AuthFlowDemo
							key={`${flowKey}-${scenario.lastUsed}-${scenario.existing2fa}-${scenario.emailOwner}`}
							scenario={scenario}
						/>
					</main>
				</div>
			) : (
				<AccountDemo />
			)}
		</div>
	);
}

function ScenarioGroup(props: {
	readonly label: string;
	onChange(next: string): void;
	readonly options: readonly (readonly [string, string])[];
	readonly value: string;
}) {
	const { label, options, value } = props;
	return (
		<fieldset className="m-0 mb-3.5 border-0 p-0">
			<legend className="text-muted mb-1.5 p-0 text-[11px] font-bold">{label}</legend>
			<div className="grid gap-1">
				{options.map(([id, text]) => (
					<label
						className={`flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-[12.5px] ${value === id ? 'bg-accent/14 text-accent-text font-semibold' : 'text-text hover:bg-text/5'}`}
						key={id}
					>
						<input
							checked={value === id}
							className="accent-(--accent)"
							name={label}
							onChange={() => props.onChange(id)}
							type="radio"
						/>
						{text}
					</label>
				))}
			</div>
		</fieldset>
	);
}
