import type { Meta, StoryObj } from '@storybook/react-vite';

import { AppSelector } from './AppSelector.js';
import { NAV_APPS } from './fixtures.js';
import { Navbar, NavbarBrand, NavbarCrumb } from './Navbar.js';

/** The brand and app pill under every app accent. Follows the theme toolbar, unlike the full demo. */
function NavbarAccents() {
	return (
		<div className="flex flex-col gap-3">
			{NAV_APPS.map((app) => (
				<section aria-label={app.name} data-accent={app.id} key={app.id}>
					<Navbar className="static">
						<NavbarBrand href="#" />
						<NavbarCrumb />
						<AppSelector apps={NAV_APPS} currentAppId={app.id} />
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
