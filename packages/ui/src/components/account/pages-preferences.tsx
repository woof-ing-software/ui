import { useEffect, useState } from 'react';
import { Button as RACButton } from 'react-aria-components';

import { Avatar } from '../Avatar.js';
import { Button, IconButton } from '../Button.js';
import { CodeIcon, GlobeIcon, SearchIcon, TrashIcon } from '../icons/glyphs.js';
import { SegmentedControl } from '../SegmentedControl.js';
import { Select, SelectItem } from '../Select.js';
import { Switch } from '../Switch.js';
import { useAccountPanel } from './context.js';
import { SettingsCard, SettingsCardHeader, SettingsRow } from './primitives.js';
import type { FollowLevel } from './types.js';

export function NotificationsPage() {
	const panel = useAccountPanel();
	const { data } = panel;
	// edits buffer locally; the panel's save bar commits them
	const [toggleDraft, setToggleDraft] = useState<Record<string, boolean>>({});
	const [levelDraft, setLevelDraft] = useState<Record<string, FollowLevel>>({});

	const effectiveToggle = (id: string, enabled: boolean) => toggleDraft[id] ?? enabled;
	const effectiveLevel = (id: string, level: FollowLevel) => levelDraft[id] ?? level;
	const isDirty =
		data.notifications.some((toggle) => effectiveToggle(toggle.id, toggle.enabled) !== toggle.enabled) ||
		data.followedArtists.some((artist) => effectiveLevel(artist.id, artist.level) !== artist.level);

	useEffect(() => {
		panel.registerUnsaved(
			isDirty
				? {
						onReset: () => {
							setToggleDraft({});
							setLevelDraft({});
						},
						onSave: () => {
							for (const toggle of data.notifications) {
								const next = effectiveToggle(toggle.id, toggle.enabled);
								if (next !== toggle.enabled) {
									panel.act({ type: 'toggle', group: 'notifications', id: toggle.id, enabled: next });
								}
							}

							for (const artist of data.followedArtists) {
								const next = effectiveLevel(artist.id, artist.level);
								if (next !== artist.level) {
									panel.act({ type: 'artist-level', id: artist.id, level: next });
								}
							}

							setToggleDraft({});
							setLevelDraft({});
						},
					}
				: null,
		);
		return () => panel.registerUnsaved(null);
		// eslint-disable-next-line react-hooks/exhaustive-deps -- drafts + data cover the registration
	}, [isDirty, toggleDraft, levelDraft, data.notifications, data.followedArtists]);

	return (
		<div className="grid gap-4">
			<SettingsCard>
				<SettingsCardHeader title="woof.ing content" />
				{data.notifications.map((toggle) => (
					<SettingsRow
						actions={
							<Switch
								aria-label={toggle.label}
								isSelected={effectiveToggle(toggle.id, toggle.enabled)}
								onChange={(enabled) => setToggleDraft((draft) => ({ ...draft, [toggle.id]: enabled }))}
							/>
						}
						key={toggle.id}
						meta={toggle.description}
						title={toggle.label}
					/>
				))}
			</SettingsCard>

			<SettingsCard>
				<SettingsCardHeader
					meta="Notification level is per artist — “None” keeps the follow, drops the pings"
					title={
						<>
							Artists you follow <span className="text-muted font-semibold">· {data.followedArtists.length}</span>
						</>
					}
				/>
				<div className="border-line bg-bg text-muted mb-1.5 flex h-8.5 items-center gap-2 rounded-full border px-3.25 text-[12.5px]">
					<SearchIcon className="size-3.5" />
					Filter artists…
				</div>
				<div className="max-h-[240px] overflow-y-auto">
					{data.followedArtists.map((artist) => (
						<SettingsRow
							actions={
								<>
									<SegmentedControl<FollowLevel>
										aria-label={`Notification level for ${artist.displayName}`}
										className="text-[11px]"
										onChange={(level) => setLevelDraft((draft) => ({ ...draft, [artist.id]: level }))}
										options={[
											{ id: 'none', label: 'None' },
											{ id: 'mentions', label: 'Mentions' },
											{ id: 'all', label: 'All' },
										]}
										value={effectiveLevel(artist.id, artist.level)}
									/>
									<IconButton
										aria-label={`Unfollow ${artist.displayName}`}
										className="hover:bg-danger/12 hover:text-danger"
										onPress={() => panel.openFlow({ kind: 'unfollow', artist })}
										size="sm"
									>
										<TrashIcon className="size-3.5" />
									</IconButton>
								</>
							}
							icon={<Avatar name={artist.displayName} size="md" />}
							iconClassName="border-0 bg-transparent"
							key={artist.id}
							meta={`@${artist.username}`}
							title={artist.displayName}
						/>
					))}
				</div>
			</SettingsCard>
		</div>
	);
}

const THEME_PREVIEWS = [
	{ id: 'light', label: 'Light', bg: '#f2eef3', surface: '#fbf9fc', line: 'rgba(42,36,48,.14)' },
	{ id: 'dark', label: 'Dark', bg: '#110e15', surface: '#1a1622', line: 'rgba(242,237,231,.09)' },
	{ id: 'black', label: 'Black', bg: '#000', surface: '#0f0c13', line: 'rgba(242,237,231,.12)' },
] as const;

export function AppearancePage() {
	const panel = useAccountPanel();
	const { data } = panel;
	const { appearance } = data;

	return (
		<div>
			<SettingsCard className="grid gap-4">
				<div className="flex items-center gap-3">
					<b className="flex-1 text-[13px] font-semibold">Language</b>
					<Select
						aria-label="Language"
						className="min-w-[170px]"
						onSelectionChange={(key) => panel.act({ type: 'appearance', patch: { language: String(key) } })}
						selectedKey={appearance.language}
					>
						<SelectItem id="en-US">
							<span className="flex items-center gap-2">
								<GlobeIcon className="text-muted size-3.5" />
								English (US)
							</span>
						</SelectItem>
						<SelectItem id="en-GB">English (UK)</SelectItem>
						<SelectItem id="de">Deutsch</SelectItem>
						<SelectItem id="ro">Română</SelectItem>
					</Select>
				</div>

				<div className="border-line flex items-center gap-3 border-t pt-4">
					<b className="flex-1 text-[13px] font-semibold">Time format</b>
					<SegmentedControl
						aria-label="Time format"
						className="w-[200px]"
						onChange={(next) => panel.act({ type: 'appearance', patch: { timeFormat: next } })}
						options={[
							{ id: '12h', label: '12-hour' },
							{ id: '24h', label: '24-hour' },
						]}
						value={appearance.timeFormat}
					/>
				</div>

				<div className="border-line border-t pt-4">
					<b className="mb-2.5 block text-[13px] font-semibold">Theme</b>
					<div className="flex gap-3.5">
						{THEME_PREVIEWS.map((theme) => {
							const isSelected = appearance.theme === theme.id;
							return (
								<RACButton
									className="group cursor-pointer border-0 bg-transparent p-0 outline-0"
									key={theme.id}
									onPress={() => panel.act({ type: 'appearance', patch: { theme: theme.id } })}
								>
									<span
										className={`border-line block h-[84px] w-[132px] overflow-hidden rounded-xl border outline-accent group-focus-visible:outline-2 group-[:focus-visible:not([data-focused])]:outline-2 ${isSelected ? 'shadow-[0_0_0_2.5px_var(--accent)]' : ''}`}
										style={{ background: theme.bg }}
									>
										<span
											className="block h-4 border-b"
											style={{
												background: `color-mix(in srgb, var(--accent) 25%, ${theme.bg})`,
												borderColor: theme.line,
											}}
										/>
										<span className="grid gap-1.5 p-2">
											<span
												className="block h-3 w-[70%] rounded-[5px] border"
												style={{ background: theme.surface, borderColor: theme.line }}
											/>
											<span
												className="block h-5.5 rounded-md border"
												style={{ background: theme.surface, borderColor: theme.line }}
											/>
										</span>
									</span>
									<span className={`mt-1.75 block text-center text-xs font-semibold ${isSelected ? '' : 'text-muted'}`}>
										{theme.label}
									</span>
								</RACButton>
							);
						})}
					</div>
				</div>

				<div className="border-line flex items-center gap-3 border-t pt-4">
					<div className="min-w-0 flex-1">
						<b className="block text-[13px] font-semibold">Sync appearance across my account</b>
						<span className="text-muted text-xs">
							{appearance.syncAcrossDevices
								? 'On — every device follows these settings.'
								: 'Off — each device keeps its own appearance.'}
						</span>
					</div>
					<Switch
						aria-label="Sync appearance"
						isSelected={appearance.syncAcrossDevices}
						onChange={(syncAcrossDevices) => panel.act({ type: 'appearance', patch: { syncAcrossDevices } })}
					/>
				</div>
			</SettingsCard>
		</div>
	);
}

export function DeveloperPage() {
	const panel = useAccountPanel();
	const { data } = panel;

	return (
		<div>
			<SettingsCard className="flex items-center gap-3">
				<span className="bg-bg border-line text-muted grid size-8.5 shrink-0 place-items-center rounded-full border">
					<CodeIcon className="size-4" />
				</span>
				<div className="min-w-0 flex-1">
					<b className="block text-[13.5px] font-bold">Developer mode</b>
					<span className="text-muted text-xs">Shows IDs and extra context-menu actions across woof.ing apps.</span>
				</div>
				<Switch
					aria-label="Developer mode"
					isSelected={data.developerMode}
					onChange={(enabled) => panel.act({ type: 'developer-mode', enabled })}
				/>
			</SettingsCard>
		</div>
	);
}

export function ExperimentsPage() {
	const panel = useAccountPanel();
	const { data } = panel;

	return (
		<div>
			<SettingsCard tone="staff">
				<div className="border-line bg-bg text-muted mb-2 flex h-9 items-center gap-2 rounded-full border px-3.25 text-[13px]">
					<SearchIcon className="size-3.5" />
					Filter experiments…
				</div>
				{data.experiments.map((experiment, index) => (
					<div className={index === 0 ? 'py-2.75' : 'border-line border-t py-2.75'} key={experiment.id}>
						<div className="flex items-center gap-3">
							<div className="min-w-0 flex-1">
								<b className="block font-mono text-[13px] font-semibold">{experiment.name}</b>
								<span className="text-muted text-xs">{experiment.description}</span>
							</div>
							<Switch
								aria-label={experiment.name}
								className="[--accent:#a99ce6]"
								isSelected={experiment.enabled}
								onChange={(enabled) => panel.act({ type: 'experiment', id: experiment.id, enabled })}
							/>
						</div>
						{experiment.enabled && experiment.variants ? (
							<div className="mt-2.25 flex items-center gap-2.5 pl-0.5">
								<span className="text-muted text-[11px] font-bold">VARIANT</span>
								<SegmentedControl
									aria-label={`${experiment.name} variant`}
									className="w-[280px]"
									onChange={(variant) => panel.act({ type: 'experiment', id: experiment.id, variant })}
									options={experiment.variants.map((variant) => ({ id: variant, label: variant }))}
									value={experiment.variant ?? experiment.variants[0]!}
								/>
							</div>
						) : null}
					</div>
				))}
			</SettingsCard>
		</div>
	);
}
