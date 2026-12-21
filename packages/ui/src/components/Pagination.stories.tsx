import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { Pagination } from './Pagination.js';

const meta = {
	title: 'Components/Pagination',
	component: Pagination,
	tags: ['autodocs'],
} satisfies Meta<typeof Pagination>;

export default meta;

// the props are a union, so stories render fixed examples instead of taking args
type Story = StoryObj;

function NumberedDemo(props: { readonly label?: string; readonly pageCount: number; readonly start: number }) {
	const [page, setPage] = useState(props.start);
	return <Pagination aria-label={props.label} onPageChange={setPage} page={page} pageCount={props.pageCount} />;
}

/** Without `getHref` the controls are buttons and the caller holds the page. */
export const Numbered: Story = {
	render: () => <NumberedDemo pageCount={12} start={6} />,
};

export const Edges: Story = {
	render: () => (
		<div className="flex flex-col gap-5">
			<NumberedDemo label="First page" pageCount={12} start={1} />
			<NumberedDemo label="Last page" pageCount={12} start={12} />
			<NumberedDemo label="Five pages" pageCount={5} start={3} />
			<NumberedDemo label="Two pages" pageCount={2} start={1} />
		</div>
	),
};

/** With `getHref` every control is a real link, for pages that exist as URLs. */
export const Links: Story = {
	render: () => <Pagination getHref={(page) => `#page-${page}`} page={3} pageCount={8} />,
};

/** Previous and next alone, with the labels a reverse-chronological list wants. */
export const Simple: Story = {
	render: () => (
		<div className="flex flex-col gap-5">
			<Pagination
				getHref={(page) => `#page-${page}`}
				nextLabel="Older"
				page={1}
				pageCount={4}
				previousLabel="Newer"
				variant="simple"
			/>
			<Pagination
				aria-label="Pagination, middle page"
				getHref={(page) => `#page-${page}`}
				nextLabel="Older"
				page={2}
				pageCount={4}
				previousLabel="Newer"
				variant="simple"
			/>
		</div>
	),
};

const TOTAL = 23;
const BATCH = 9;

function LoadMoreDemo() {
	const [shown, setShown] = useState(BATCH);
	const [isLoading, setIsLoading] = useState(false);
	return (
		<Pagination
			hasMore={shown < TOTAL}
			isLoading={isLoading}
			onLoadMore={() => {
				setIsLoading(true);
				setTimeout(() => {
					setShown((current) => Math.min(TOTAL, current + BATCH));
					setIsLoading(false);
				}, 800);
			}}
			summary={`Showing ${shown} of ${TOTAL} walks`}
			variant="load-more"
		/>
	);
}

/** One button per batch. It goes away after the last batch; the summary stays. */
export const LoadMore: Story = {
	render: () => <LoadMoreDemo />,
};

export const LoadMoreStates: Story = {
	render: () => (
		<div className="flex items-start gap-8">
			<Pagination onLoadMore={() => {}} variant="load-more" />
			<Pagination isLoading onLoadMore={() => {}} variant="load-more" />
			<Pagination hasMore={false} onLoadMore={() => {}} summary="Showing 23 of 23 walks" variant="load-more" />
		</div>
	),
};

/** The current page and hover borders follow the nearest scoped accent. */
export const ScopedAccent: Story = {
	render: () => (
		<div className="flex flex-col gap-5">
			{(['community', 'art-corner', 'support', 'moderation'] as const).map((accent) => (
				<div data-accent={accent} key={accent}>
					<Pagination aria-label={`Pagination, ${accent}`} onPageChange={() => {}} page={2} pageCount={5} />
				</div>
			))}
		</div>
	),
};
