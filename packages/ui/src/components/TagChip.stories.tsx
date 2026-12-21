import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { TagChip, TagChipGroup } from './TagChip.js';

const meta = {
	title: 'Components/TagChip',
	component: TagChip,
	tags: ['autodocs'],
	args: {
		children: '#hiking',
	},
} satisfies Meta<typeof TagChip>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Without `href` or `onPress` a chip is plain text, safe inside another link. */
export const Static: Story = {};

export const Sizes: Story = {
	render: (args) => (
		<div className="flex items-center gap-2">
			<TagChip {...args} size="sm" />
			<TagChip {...args} size="md" />
			<TagChip {...args} size="lg" />
		</div>
	),
};

export const Links: Story = {
	render: (args) => (
		<ul aria-label="Tags" className="flex flex-wrap gap-2">
			{['hiking', 'day-trips', 'lakes', 'maps'].map((tag) => (
				<li key={tag}>
					<TagChip {...args} href="#">
						#{tag}
					</TagChip>
				</li>
			))}
		</ul>
	),
};

/** A link chip with `isSelected` carries `aria-current="page"`. */
export const CurrentLink: Story = {
	render: (args) => (
		<nav aria-label="Regions" className="flex flex-wrap gap-2">
			{['Coast', 'Lakes', 'Highlands'].map((region) => (
				<TagChip key={region} {...args} href="#" isSelected={region === 'Lakes'} size="lg">
					{region}
				</TagChip>
			))}
		</nav>
	),
};

const FILTERS = ['All', 'Coast', 'Lakes', 'Highlands'] as const;

function FilterDemo() {
	const [active, setActive] = useState<(typeof FILTERS)[number]>('All');
	return (
		<TagChipGroup
			aria-label="Filter by region"
			disallowEmptySelection
			onSelectionChange={(keys) => {
				const [next] = keys;
				if (next !== undefined) {
					setActive(next as (typeof FILTERS)[number]);
				}
			}}
			selectedKeys={[active]}
		>
			{FILTERS.map((filter) => (
				<TagChip id={filter} key={filter} size="lg">
					{filter}
				</TagChip>
			))}
		</TagChipGroup>
	);
}

/** Chips with an `id` inside `TagChipGroup` form a radio group: one tab stop, arrow keys move between chips. */
export const Filters: Story = {
	render: () => <FilterDemo />,
};

function ToggleDemo() {
	const [on, setOn] = useState(false);
	return (
		<TagChip isSelected={on} onPress={() => setOn((current) => !current)} size="lg">
			Dog friendly
		</TagChip>
	);
}

function RemovableDemo() {
	const [tags, setTags] = useState(['hiking', 'lakes', 'maps']);
	return (
		<div className="flex min-h-8 flex-wrap items-center gap-2">
			{tags.map((tag) => (
				<TagChip
					isSelected
					key={tag}
					onRemove={() => setTags((current) => current.filter((item) => item !== tag))}
					removeLabel="Remove filter"
					size="lg"
				>
					#{tag}
				</TagChip>
			))}
			{tags.length === 0 ? <span className="text-muted text-xs">No filters</span> : null}
		</div>
	);
}

/** A lone toggle: `onPress` with `isSelected`, no group. */
export const Toggle: Story = {
	render: () => <ToggleDemo />,
};

export const Removable: Story = {
	render: () => <RemovableDemo />,
};

export const Disabled: Story = {
	render: (args) => (
		<div className="flex items-center gap-2">
			<TagChip {...args} isDisabled onPress={() => {}} />
			<TagChip {...args} isDisabled isSelected onPress={() => {}} />
		</div>
	),
};

/** The selected state follows the nearest `--accent`, set here per chip. */
export const ScopedAccent: Story = {
	render: (args) => (
		<div className="flex flex-wrap gap-2">
			{(['community', 'art-corner', 'blog', 'support', 'moderation'] as const).map((accent) => (
				<TagChip key={accent} {...args} isSelected size="lg" style={{ '--accent': `var(--accent-${accent})` }}>
					{accent}
				</TagChip>
			))}
		</div>
	),
};
