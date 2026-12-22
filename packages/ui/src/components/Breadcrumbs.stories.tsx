import type { Meta, StoryObj } from '@storybook/react-vite';

import { Breadcrumb, Breadcrumbs } from './Breadcrumbs.js';

const meta = {
	title: 'Components/Breadcrumbs',
	component: Breadcrumbs,
	tags: ['autodocs'],
	args: {
		children: null,
	},
} satisfies Meta<typeof Breadcrumbs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The last crumb has no `href`, so it is the current page. */
export const CurrentPage: Story = {
	render: (args) => (
		<Breadcrumbs {...args}>
			<Breadcrumb href="#">Guides</Breadcrumb>
			<Breadcrumb href="#">Day walks</Breadcrumb>
			<Breadcrumb>Lake loop</Breadcrumb>
		</Breadcrumbs>
	),
};

/** Every crumb has an `href`: the trail stops at the parent and the page itself is not listed. The parent uses `variant="accent"`. */
export const ParentTrail: Story = {
	render: (args) => (
		<Breadcrumbs {...args}>
			<Breadcrumb href="#">Guides</Breadcrumb>
			<Breadcrumb href="#" variant="accent">
				Day walks
			</Breadcrumb>
		</Breadcrumbs>
	),
};

export const Wrapping: Story = {
	render: (args) => (
		<div className="w-64">
			<Breadcrumbs {...args}>
				<Breadcrumb href="#">Guides</Breadcrumb>
				<Breadcrumb href="#">Regions</Breadcrumb>
				<Breadcrumb href="#">Northern lakes</Breadcrumb>
				<Breadcrumb href="#">Day walks</Breadcrumb>
				<Breadcrumb>Lake loop from the north car park</Breadcrumb>
			</Breadcrumbs>
		</div>
	),
};

/** A crumb with `variant="accent"` follows the nearest scoped accent. */
export const ScopedAccent: Story = {
	render: (args) => (
		<div className="flex flex-col gap-3">
			{(['community', 'art-corner', 'support'] as const).map((accent) => (
				<div data-accent={accent} key={accent}>
					<Breadcrumbs {...args} aria-label={`Breadcrumbs, ${accent}`}>
						<Breadcrumb href="#">Guides</Breadcrumb>
						<Breadcrumb href="#" variant="accent">
							{accent}
						</Breadcrumb>
					</Breadcrumbs>
				</div>
			))}
			<Breadcrumbs {...args} aria-label="Breadcrumbs, one crumb with its own colour">
				<Breadcrumb href="#">Guides</Breadcrumb>
				<Breadcrumb href="#" style={{ '--accent': 'var(--accent-support)' }} variant="accent">
					scoped on the crumb
				</Breadcrumb>
			</Breadcrumbs>
		</div>
	),
};
