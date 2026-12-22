import type { Meta, StoryObj } from '@storybook/react-vite';

import { Badge } from './components/Badge.js';
import { Button } from './components/Button.js';
import { Card } from './components/Card.js';
import { DiffView } from './components/DiffView.js';
import { CheckIcon } from './components/icons/glyphs.js';
import { Link } from './components/Link.js';
import { DialogIcon } from './components/Modal.js';
import { AppSelector } from './components/navbar/AppSelector.js';
import { LOCALES, NAV_APPS, NAV_NOTIFICATIONS } from './components/navbar/fixtures.js';
import { Navbar, NavbarBrand, NavbarCrumb, NavbarSpacer } from './components/navbar/Navbar.js';
import { NavbarNotifications } from './components/navbar/NavbarNotifications.js';
import { NavbarVisitor } from './components/navbar/NavbarVisitor.js';
import { TagChip } from './components/TagChip.js';
import { Wordmark } from './components/Wordmark.js';
import { cx } from './styles/cva.js';
import { focusRing } from './styles/focus-ring.js';

/** What the row shows on one background. `data-m` names each sample for contrast measurement. */
function Samples({ on }: { readonly on: string }) {
	return (
		<div className="flex flex-wrap items-center gap-x-4 gap-y-2">
			<span data-m={`link/${on}`}>
				<Link href="#">Accent link</Link>
			</span>
			<span data-m={`chip/${on}`}>
				<TagChip isSelected>Selected chip</TagChip>
			</span>
			<span data-m={`badge/${on}`}>
				<Badge variant="accent">Accent</Badge>
			</span>
			<span data-m={`outline/${on}`}>
				<Badge variant="accent-outline">Outline</Badge>
			</span>
			<span data-m={`solid/${on}`}>
				<Badge variant="accent-solid">Solid</Badge>
			</span>
			<span data-m={`staff/${on}`}>
				<Badge variant="staff">Staff</Badge>
			</span>
			<span
				className={cx(
					focusRing({ isFocusVisible: true }),
					'border-line text-muted rounded-full border px-3 py-1 text-xs',
				)}
				data-m={`ring/${on}`}
			>
				Focus ring
			</span>
		</div>
	);
}

/**
 * The accent-derived colours under each app accent, on the page, a surface, a tinted card and the
 * navbar. Use the theme toolbar to check light, dark and black. Contrast figures are measured here.
 * Not on this page: hover and pressed fills, surface-2, and the app switcher's cards.
 */
function ContrastBoard() {
	return (
		<div className="flex flex-col gap-7 pb-8 font-sans">
			{NAV_APPS.map((app) => (
				<section aria-label={app.name} className="flex flex-col gap-3" data-accent={app.id} key={app.id}>
					<Navbar className="static">
						<NavbarBrand href="#" />
						<NavbarCrumb />
						<AppSelector apps={NAV_APPS} currentAppId={app.id} />
						<NavbarSpacer />
						<NavbarNotifications allHref="#" notifications={NAV_NOTIFICATIONS} />
						<NavbarVisitor
							settings={{
								locales: LOCALES,
								onChange: () => {},
								value: { hourCycle: '24h', locale: 'en-US', theme: 'dark' },
							}}
							user={null}
						/>
					</Navbar>
					<div className="mx-auto flex w-full max-w-[1160px] flex-col gap-3 px-5">
						<div className="flex flex-wrap items-center gap-x-5 gap-y-2">
							<span data-m="wordmark/page">
								<Wordmark size="sm" />
							</span>
							<Samples on="page" />
							<Button size="sm">Primary</Button>
						</div>
						<div className="grid grid-cols-2 gap-3 max-sm:grid-cols-1">
							<Card padding="sm">
								<Samples on="surface" />
							</Card>
							<Card padding="sm" variant="tinted">
								<Samples on="tinted" />
							</Card>
						</div>
					</div>
				</section>
			))}
			<section aria-label="Status colours" className="mx-auto flex w-full max-w-[1160px] flex-col gap-3 px-5">
				<div className="flex flex-wrap items-center gap-5">
					<span className="text-success text-sm font-semibold" data-m="success/page">
						Saved, on the page
					</span>
					<Card className="flex items-center gap-3" padding="sm">
						<DialogIcon className="m-0" tone="success">
							<CheckIcon />
						</DialogIcon>
						<span className="text-success text-sm font-semibold" data-m="success/surface">
							Saved, on a surface
						</span>
					</Card>
				</div>
				<DiffView
					after={'One line stays.\nThis line is new.\nSo is this one.'}
					afterLabel="After"
					before={'One line stays.\nThis line goes.'}
					beforeLabel="Before"
				/>
			</section>
		</div>
	);
}

const meta = {
	title: 'Theme/Contrast',
	component: ContrastBoard,
	parameters: {
		layout: 'fullscreen',
	},
} satisfies Meta<typeof ContrastBoard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const AllAccents: Story = {};
