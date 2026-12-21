import type { Meta, StoryObj } from '@storybook/react-vite';

import { Footer } from './Footer.js';

const LINKS = [
	{ href: '#feed', label: 'RSS' },
	{ href: '#about', label: 'About' },
	{ href: '#source', label: 'Source' },
] as const;

const meta = {
	title: 'Components/Footer',
	component: Footer,
	tags: ['autodocs'],
	parameters: {
		layout: 'fullscreen',
	},
	args: {
		children: 'Trail notes',
		links: LINKS,
	},
} satisfies Meta<typeof Footer>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithoutLinks: Story = {
	args: {
		links: [],
	},
};

/** On a narrow screen the links drop under the leading content. */
export const Narrow: Story = {
	args: {
		children: 'Trail notes, a walking journal',
		links: [...LINKS, { href: '#contact', label: 'Contact' }, { href: '#privacy', label: 'Privacy' }],
	},
	decorators: [
		(Story) => (
			<div className="w-72">
				<Story />
			</div>
		),
	],
};

/**
 * The footer itself uses no accent. Accent marks in the leading content follow the nearest
 * scoped accent. Each footer sits in an `article` here because a page has one footer landmark.
 */
export const ScopedAccent: Story = {
	render: (args) => (
		<div className="flex flex-col gap-4">
			{(['community', 'art-corner', 'support'] as const).map((accent) => (
				<article aria-label={accent} data-accent={accent} key={accent}>
					<Footer {...args} linksLabel={`Footer, ${accent}`}>
						<span className="flex items-center gap-2">
							<span aria-hidden className="bg-accent size-2 rounded-full" />
							Trail notes, {accent}
						</span>
					</Footer>
				</article>
			))}
		</div>
	),
};
