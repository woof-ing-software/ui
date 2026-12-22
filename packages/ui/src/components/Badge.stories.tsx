import type { Meta, StoryObj } from '@storybook/react-vite';

import type { StyleWithVars } from '../styles/style-props.js';
import { Badge } from './Badge.js';

const meta = {
	title: 'Components/Badge',
	component: Badge,
	tags: ['autodocs'],
	args: {
		children: 'Guides',
	},
} satisfies Meta<typeof Badge>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Neutral: Story = {};

export const Variants: Story = {
	render: (args) => (
		<div className="flex flex-wrap items-center gap-2">
			<Badge {...args} variant="neutral" />
			<Badge {...args} variant="accent" />
			<Badge {...args} variant="accent-outline" />
			<Badge {...args} variant="accent-solid" />
			<Badge {...args} variant="warning" />
			<Badge {...args} variant="staff" />
			<Badge {...args} variant="dashed" />
		</div>
	),
};

/** The accent variants follow the nearest scoped accent, on the page background and on a surface. */
export const ScopedAccent: Story = {
	render: () => (
		<div className="flex flex-col gap-3">
			{(['community', 'art-corner', 'blog', 'support', 'moderation'] as const).map((accent) => (
				<div className="flex items-center gap-2" data-accent={accent} key={accent}>
					<Badge variant="accent">{accent}</Badge>
					<Badge variant="accent-outline">outline</Badge>
					<span className="bg-surface border-line flex gap-2 rounded-lg border px-2 py-1.5">
						<Badge variant="accent">on surface</Badge>
						<Badge variant="accent-outline">outline</Badge>
					</span>
				</div>
			))}
			{/* a colour outside the app palette, as a consumer scoping its own category colour would set */}
			<div className="flex items-center gap-2" style={{ '--accent': '#9fd66b' } as StyleWithVars}>
				<Badge variant="accent">custom</Badge>
				<Badge variant="accent-outline">outline</Badge>
			</div>
		</div>
	),
};
