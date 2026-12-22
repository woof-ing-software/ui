import {
	Button as RACButton,
	DialogTrigger,
	Menu as RACMenu,
	MenuItem as RACMenuItem,
	MenuTrigger,
	Separator as RACSeparator,
} from 'react-aria-components';

import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { cva, cx } from '../../styles/cva.js';
import { focusRingFallback } from '../../styles/focus-ring.js';
import { Popover } from '../Popover.js';
import { Sheet } from '../Sheet.js';
import { ChevronDownIcon } from './icons.js';
import type { NavApp } from './types.js';

const pillStyles = cva({
	base: [
		// the label is pill-ink scaled by the theme's --ink-mix: plain pill-ink is under 4.5:1 on the light pill
		'bg-pill text-[color-mix(in_srgb,var(--accent)_calc(var(--ink-mix)*0.65),var(--text))] flex cursor-pointer items-center gap-1.5 rounded-full border-0 px-3 py-[7px] font-sans text-sm font-[650] whitespace-nowrap',
		'hover:brightness-110',
		'outline-accent focus-visible:outline-2 outline-offset-2 outline-0',
		focusRingFallback,
	],
});

const appCardStyles = cva({
	base: [
		'flex w-full cursor-pointer items-center gap-3 rounded-xl px-[13px] py-[11px] outline-0 transition-colors',
		'bg-[color-mix(in_srgb,var(--accent)_15%,transparent)]',
		'hover:bg-[color-mix(in_srgb,var(--accent)_22%,transparent)]',
		'focus:bg-[color-mix(in_srgb,var(--accent)_22%,transparent)]',
	],
	variants: {
		isCurrent: {
			true: 'bg-[color-mix(in_srgb,var(--accent)_26%,transparent)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_45%,transparent)] hover:bg-[color-mix(in_srgb,var(--accent)_26%,transparent)] focus:bg-[color-mix(in_srgb,var(--accent)_26%,transparent)]',
		},
	},
});

// Card ink scales with the theme's --ink-mix: a fixed 75% accent is under 4.5:1 on the light tints.
// The name and tick sit at 0.65, which the moderation accent needs on dark; the icon only needs 3:1.
function AppCard({ app, isCurrent }: { readonly app: NavApp; readonly isCurrent: boolean }) {
	return (
		<RACMenuItem
			className={cx(appCardStyles({ isCurrent }), 'mt-[7px] first:mt-0')}
			data-accent={app.id}
			href={app.href}
			id={app.id}
			textValue={app.name}
		>
			{app.icon ? (
				<span
					aria-hidden
					className="shrink-0 text-[color-mix(in_srgb,var(--accent)_calc(var(--ink-mix)*0.75),var(--text))] [&_svg]:size-[23px]"
				>
					{app.icon}
				</span>
			) : null}
			<div className="flex-1">
				<span className="block text-[13.5px] font-[650] text-[color-mix(in_srgb,var(--accent)_calc(var(--ink-mix)*0.65),var(--text))]">
					{app.name}
					{app.isStaffOnly ? (
						<span className="ml-2 inline-block rounded-full bg-[color-mix(in_srgb,var(--accent-moderation)_22%,transparent)] px-1.5 py-px align-middle text-[10px] font-extrabold tracking-[0.06em] text-[color-mix(in_srgb,var(--accent-moderation)_calc(var(--ink-mix)*0.45),var(--text))]">
							STAFF
						</span>
					) : null}
				</span>
				{app.description ? (
					// plain muted is 4.4:1 on the current card's tint
					<span className="mt-px block text-[11.5px] text-[color-mix(in_srgb,var(--muted)_75%,var(--text))]">
						{app.description}
					</span>
				) : null}
			</div>
			{isCurrent ? (
				<span
					aria-hidden
					className="text-xs font-extrabold text-[color-mix(in_srgb,var(--accent)_calc(var(--ink-mix)*0.65),var(--text))]"
				>
					✓
				</span>
			) : null}
		</RACMenuItem>
	);
}

export type AppMenuProps = {
	readonly apps: readonly NavApp[];
	readonly currentAppId: string;
	onAction?(appId: string): void;
};

/** The tinted app-card list — shared by the desktop popover and the mobile sheet. */
export function AppMenu(props: AppMenuProps) {
	const publicApps = props.apps.filter((app) => !app.isStaffOnly);
	const staffApps = props.apps.filter((app) => app.isStaffOnly);

	return (
		<RACMenu
			className="max-h-[inherit] overflow-auto p-[7px] outline-0"
			onAction={(key) => props.onAction?.(String(key))}
		>
			{publicApps.map((app) => (
				<AppCard app={app} isCurrent={app.id === props.currentAppId} key={app.id} />
			))}
			{staffApps.length > 0 ? <RACSeparator className="bg-line mx-1 mt-[7px] h-px border-0" /> : null}
			{staffApps.map((app) => (
				<AppCard app={app} isCurrent={app.id === props.currentAppId} key={app.id} />
			))}
		</RACMenu>
	);
}

export type AppSelectorProps = {
	readonly apps: readonly NavApp[];
	readonly currentAppId: string;
	onSelect?(appId: string): void;
};

/** App-pill trigger + the tinted app-card switcher: popover on desktop, bottom sheet below sm. */
export function AppSelector(props: AppSelectorProps) {
	const isMobile = useMediaQuery('(max-width: 639px)');
	const current = props.apps.find((app) => app.id === props.currentAppId);

	const pill = (
		// explicit label: below sm the name span is display:none and would leave the button nameless
		<RACButton aria-label={current ? `Switch app: ${current.name}` : 'Switch app'} className={pillStyles()}>
			{current?.icon ? (
				<span aria-hidden className="-ml-0.5 [&_svg]:size-[21px]">
					{current.icon}
				</span>
			) : null}
			{/* with an icon present the name collapses on mobile — the icon is the compact form */}
			<span className={current?.icon ? 'max-sm:hidden' : undefined}>{current?.name}</span>
			<ChevronDownIcon className="size-3 opacity-70" />
		</RACButton>
	);

	if (isMobile) {
		return (
			<DialogTrigger>
				{pill}
				<Sheet aria-label="Switch app">
					{({ close }) => (
						<AppMenu
							apps={props.apps}
							currentAppId={props.currentAppId}
							onAction={(appId) => {
								props.onSelect?.(appId);
								close();
							}}
						/>
					)}
				</Sheet>
			</DialogTrigger>
		);
	}

	return (
		<MenuTrigger>
			{pill}
			<Popover className="w-[330px]" placement="bottom start">
				<AppMenu apps={props.apps} currentAppId={props.currentAppId} onAction={(appId) => props.onSelect?.(appId)} />
			</Popover>
		</MenuTrigger>
	);
}
