import type { Meta, StoryObj } from '@storybook/react-vite';

import { DiffView } from './DiffView.js';
import { Link } from './Link.js';

const BEFORE = `---
title: Lake loop from the north car park
distance: 4.2 km
---

A short walk with a steady climb and a lake at the halfway point.

## Getting there

Park at the north car park. It fills up by ten on a dry weekend.

## The route

Follow the red waymarks from the gate.
The path is firm underfoot the whole way round.
Allow an hour and a half.
`;

const AFTER = `---
title: Lake loop from the north car park
distance: 4.6 km
updated: true
---

A short walk with a steady climb and a lake at the halfway point.

## Getting there

Park at the north car park. It fills up by ten on a dry weekend, so come early or take the bus, which stops at the gate on the hour from the town square.

## The route

Follow the red waymarks from the gate.
After rain the last stretch is muddy. The boardwalk to the east avoids it and adds ten minutes.
Allow two hours.

## Dogs

Dogs are welcome on a lead.
`;

const meta = {
	title: 'Components/DiffView',
	component: DiffView,
	tags: ['autodocs'],
	parameters: {
		layout: 'padded',
	},
	args: {
		after: AFTER,
		afterLabel: 'Second edit',
		before: BEFORE,
		beforeLabel: 'Original',
	},
	decorators: [
		(Story) => (
			<div className="mx-auto max-w-[880px]">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof DiffView>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Split: Story = {};

/** One column for narrow screens: removed lines above the lines that replaced them. */
export const Stacked: Story = {
	args: {
		layout: 'stacked',
	},
	decorators: [
		(Story) => (
			<div className="mx-auto max-w-[420px]">
				<Story />
			</div>
		),
	],
};

export const StackedScrolling: Story = {
	args: {
		className: 'max-h-72',
		layout: 'stacked',
	},
	decorators: Stacked.decorators,
};

/** A `max-h-*` class makes the view scroll under pinned headings. Labels take rich content. */
export const Scrolling: Story = {
	args: {
		afterLabel: (
			<>
				Second edit · Add the boardwalk detour ·{' '}
				<Link href="#second" variant="default">
					4be19c2
				</Link>
			</>
		),
		beforeLabel: (
			<>
				Original · First draft ·{' '}
				<Link href="#first" variant="default">
					a31f0d7
				</Link>
			</>
		),
		className: 'max-h-72',
	},
};

export const Identical: Story = {
	args: {
		after: BEFORE,
	},
};

/** The view itself uses no accent. Its focus ring, and links in its headings on hover, follow the nearest scoped accent. */
export const ScopedAccent: Story = {
	args: {
		afterLabel: (
			<>
				Second edit ·{' '}
				<Link href="#second" variant="default">
					view source
				</Link>
			</>
		),
		className: 'max-h-56',
	},
	render: (args) => (
		<div className="flex flex-col gap-5">
			{(['community', 'support'] as const).map((accent) => (
				<div data-accent={accent} key={accent}>
					<DiffView {...args} aria-label={`Text comparison, ${accent}`} />
				</div>
			))}
		</div>
	),
};
