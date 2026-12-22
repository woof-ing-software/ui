import type { Meta, StoryObj } from '@storybook/react-vite';
import { DialogTrigger } from 'react-aria-components';

import { useMediaQuery } from '../hooks/useMediaQuery.js';
import { Button } from './Button.js';
import { DiffView } from './DiffView.js';
import { Modal, ModalHeading } from './Modal.js';

const meta = {
	title: 'Components/Modal',
	component: Modal,
	parameters: {
		layout: 'centered',
	},
	args: {
		children: null,
	},
} satisfies Meta<typeof Modal>;

export default meta;

type Story = StoryObj<typeof meta>;

const SIZES = [
	['sm', '330px'],
	['md', '356px'],
	['lg', '420px'],
	['xl', '640px'],
	['2xl', '880px'],
] as const;

/** Each size caps the width from `sm` up. Below `sm` they are all the same bottom sheet. */
export const Sizes: Story = {
	render: () => (
		<div className="flex flex-wrap gap-2">
			{SIZES.map(([size, width]) => (
				<DialogTrigger key={size}>
					<Button variant="secondary">
						{size} · {width}
					</Button>
					<Modal size={size}>
						<ModalHeading>Size {size}</ModalHeading>
						<p className="text-muted mt-2 text-sm">Up to {width} wide. Press Escape or click outside to close.</p>
						<div className="mt-4 flex justify-end">
							<Button size="sm" slot="close" variant="secondary">
								Close
							</Button>
						</div>
					</Modal>
				</DialogTrigger>
			))}
		</div>
	),
};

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

function CompareDialog(props: { readonly layout: 'responsive' | 'split' | 'stacked' }) {
	const isPhone = useMediaQuery('(max-width: 639px)');
	const layout = props.layout === 'responsive' ? (isPhone ? 'stacked' : 'split') : props.layout;
	return (
		<DialogTrigger defaultOpen>
			<Button variant="secondary">Compare versions</Button>
			<Modal size={props.layout === 'stacked' ? 'lg' : '2xl'}>
				<div className="flex items-baseline gap-3">
					<ModalHeading>Compare versions</ModalHeading>
					<span className="text-muted text-xs">2 versions</span>
				</div>
				{/* its own max height, so the heading and the Close button stay in view while the diff scrolls */}
				<DiffView
					after={AFTER}
					afterLabel="Second edit"
					before={BEFORE}
					beforeLabel="Original"
					className="mt-3.5 max-h-[60dvh]"
					layout={layout}
				/>
				<div className="mt-4 flex justify-end">
					<Button size="sm" slot="close" variant="secondary">
						Close
					</Button>
				</div>
			</Modal>
		</DialogTrigger>
	);
}

/**
 * The pattern to copy: `size="2xl"` with a `DiffView` that is side by side from `sm` up and stacked
 * below it, where the dialog is a bottom sheet and two columns no longer fit. The switch is
 * `useMediaQuery('(max-width: 639px)')`. The story opens the dialog on load.
 */
export const Compare: Story = {
	render: () => <CompareDialog layout="responsive" />,
};

/** Split at every width, to show the `2xl` size on its own. */
export const CompareSplit: Story = {
	render: () => <CompareDialog layout="split" />,
};

/** Stacked at every width, in an `lg` dialog. */
export const CompareStacked: Story = {
	render: () => <CompareDialog layout="stacked" />,
};
