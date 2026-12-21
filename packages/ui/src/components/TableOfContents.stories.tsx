import type { Meta, StoryObj } from '@storybook/react-vite';

import { Prose } from './Prose.js';
import { TableOfContents } from './TableOfContents.js';

const ITEMS = [
	{ id: 'what-to-pack', label: 'What to pack' },
	{ id: 'reading-the-map', label: 'Reading the map' },
	{ id: 'weather-and-daylight', label: 'Weather and daylight' },
	{ id: 'on-the-trail', label: 'On the trail' },
] as const;

const meta = {
	title: 'Components/TableOfContents',
	component: TableOfContents,
	tags: ['autodocs'],
	args: {
		items: ITEMS,
	},
} satisfies Meta<typeof TableOfContents>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The inline box: a numbered list for the top of a page. */
export const Box: Story = {
	decorators: [
		(Story) => (
			<div className="w-[480px]">
				<Story />
			</div>
		),
	],
};

/** The rail with `activeId` set by the caller. */
export const Rail: Story = {
	args: {
		activeId: 'reading-the-map',
		title: 'In this guide',
		variant: 'rail',
	},
	decorators: [
		(Story) => (
			<div className="w-[200px]">
				<Story />
			</div>
		),
	],
};

const PARAGRAPH =
	'Plan the day around the slowest walker and the earliest sunset. A route that looks short on paper takes longer once the path climbs, the ground turns wet, or the group stops to look at the view, which it should.';

/** Without `activeId` the rail tracks document scroll. Scroll the page, or follow a link. */
export const ScrollSpy: Story = {
	args: {
		title: 'In this guide',
		variant: 'rail',
	},
	parameters: {
		layout: 'fullscreen',
	},
	render: (args) => (
		<div className="mx-auto grid max-w-[980px] grid-cols-[minmax(0,1fr)_200px] gap-14 px-5 py-8">
			<Prose>
				<p>{PARAGRAPH}</p>
				{ITEMS.map((item) => (
					<section key={item.id}>
						<h2 id={item.id}>{item.label}</h2>
						<p>{PARAGRAPH}</p>
						<p>{PARAGRAPH}</p>
						<p>{PARAGRAPH}</p>
					</section>
				))}
			</Prose>
			<TableOfContents {...args} className="sticky top-8 self-start" scrollOffset={96} />
		</div>
	),
};

/** Links and the active marker follow the nearest scoped accent. */
export const ScopedAccent: Story = {
	render: (args) => (
		<div className="flex gap-10">
			{(['community', 'art-corner', 'support'] as const).map((accent) => (
				<div className="flex w-[220px] flex-col gap-6" data-accent={accent} key={accent}>
					<TableOfContents {...args} title={`On this page, ${accent}`} />
					<TableOfContents {...args} activeId="reading-the-map" title={`In this guide, ${accent}`} variant="rail" />
				</div>
			))}
		</div>
	),
};
