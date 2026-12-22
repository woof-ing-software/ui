import type { Meta, StoryObj } from '@storybook/react-vite';

import { AppSelector } from './AppSelector.js';
import { LOCALES, NAV_APPS, NAV_NOTIFICATIONS } from './fixtures.js';
import { Navbar, NavbarBrand, NavbarCrumb, NavbarSpacer } from './Navbar.js';
import { NavbarNotifications } from './NavbarNotifications.js';
import { NavbarVisitor } from './NavbarVisitor.js';

/**
 * The accent-coloured parts of the bar (brand, app pill, unread bell, login hint) under every
 * app accent. Follows the theme toolbar, unlike the full demo.
 */
function NavbarAccents() {
	return (
		<div className="flex flex-col gap-3">
			{NAV_APPS.map((app) => (
				<section aria-label={app.name} data-accent={app.id} key={app.id}>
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
				</section>
			))}
		</div>
	);
}

const meta = {
	title: 'Shell/Navbar accents',
	component: NavbarAccents,
	parameters: {
		layout: 'fullscreen',
	},
} satisfies Meta<typeof NavbarAccents>;

export default meta;

type Story = StoryObj<typeof meta>;

export const AllApps: Story = {};
