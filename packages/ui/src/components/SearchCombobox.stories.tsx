import type { Meta, StoryObj } from '@storybook/react-vite';
import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';

import { IconButton } from './Button.js';
import { SearchCombobox, SearchComboboxItem } from './SearchCombobox.js';

type Walk = {
	readonly id: string;
	readonly meta: string;
	readonly title: string;
};

const WALKS: readonly Walk[] = [
	{ id: 'lake-loop', title: 'Lake loop from the north car park', meta: 'Lakes · 4.2 km' },
	{ id: 'lakeside-evening', title: 'Lakeside path for a summer evening', meta: 'Lakes · 2.8 km' },
	{ id: 'two-lakes', title: 'Two lakes and the pass between them', meta: 'Highlands · 14 km' },
	{ id: 'ridge-lookout', title: 'Ridge path to the old lookout', meta: 'Ridges · 9.8 km' },
	{ id: 'beech-wood', title: 'River walk through the beech wood', meta: 'Woods · 6.1 km' },
	{ id: 'harbour-wall', title: 'Harbour wall and the lighthouse', meta: 'Coast · 3.5 km' },
];

function highlight(title: string, query: string): ReactNode {
	const index = title.toLowerCase().indexOf(query.toLowerCase());
	if (index === -1) {
		return title;
	}

	return (
		<>
			{title.slice(0, index)}
			<mark>{title.slice(index, index + query.length)}</mark>
			{title.slice(index + query.length)}
		</>
	);
}

type DemoProps = {
	/** Never finishes searching, to hold the loading state. */
	readonly isStuck?: boolean;
	/** Adds a close button in the `after` slot, as a collapsible mobile field has. */
	readonly withClose?: boolean;
	readonly withMedia?: boolean;
};

/** Stands in for a real search: filters a fixed list after a short delay. */
function SearchDemo({ isStuck = false, withClose = false, withMedia = true }: DemoProps) {
	const [query, setQuery] = useState('');
	const [results, setResults] = useState<readonly Walk[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [submitted, setSubmitted] = useState<string | null>(null);

	useEffect(() => {
		const term = query.trim().toLowerCase();
		if (term === '') {
			setResults([]);
			setIsLoading(false);
			return;
		}

		setIsLoading(true);
		if (isStuck) {
			return;
		}

		const timer = setTimeout(() => {
			setResults(WALKS.filter((walk) => walk.title.toLowerCase().includes(term)).slice(0, 3));
			setIsLoading(false);
		}, 250);
		return () => clearTimeout(timer);
	}, [isStuck, query]);

	return (
		<div className="flex h-[340px] w-80 flex-col gap-3">
			<SearchCombobox
				after={
					withClose ? (
						<IconButton aria-label="Close search" onPress={() => setQuery('')}>
							<X aria-hidden />
						</IconButton>
					) : undefined
				}
				aria-label="Search walks"
				heading={`Walks matching “${query.trim()}”`}
				inputValue={query}
				isLoading={isLoading}
				items={results}
				onInputChange={setQuery}
				onSubmit={setSubmitted}
				placeholder="Search walks…"
			>
				{(walk) => (
					<SearchComboboxItem
						description={walk.meta}
						href={`#${walk.id}`}
						media={
							withMedia ? (
								<span className="block size-full [background:linear-gradient(135deg,var(--accent),var(--surface-2))]" />
							) : undefined
						}
						textValue={walk.title}
					>
						{highlight(walk.title, query.trim())}
					</SearchComboboxItem>
				)}
			</SearchCombobox>
			<p aria-live="polite" className="text-muted text-center font-sans text-xs">
				{submitted === null ? 'Try “lake”, then Enter for all results.' : `Asked for all results for “${submitted}”.`}
			</p>
		</div>
	);
}

const meta = {
	title: 'Components/SearchCombobox',
	component: SearchDemo,
	parameters: {
		layout: 'centered',
	},
} satisfies Meta<typeof SearchDemo>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Type "lake" for results, "zzz" for the no-match state. */
export const Default: Story = {};

export const WithoutMedia: Story = {
	args: {
		withMedia: false,
	},
};

/**
 * A control in the `after` slot stays reachable by assistive technology while results are open.
 * The same button placed next to the component would be hidden then.
 */
export const WithCloseButton: Story = {
	args: {
		withClose: true,
	},
};

/** A search that never returns: type anything to see the loading state. */
export const Loading: Story = {
	args: {
		isStuck: true,
	},
};

/** A scoped accent around the box carries into the dropdown, though that is portalled to the body. */
export const ScopedAccent: Story = {
	render: (args) => (
		<div data-accent="support">
			<SearchDemo {...args} />
		</div>
	),
};
