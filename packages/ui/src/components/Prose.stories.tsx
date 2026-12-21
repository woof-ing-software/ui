import type { Meta, StoryObj } from '@storybook/react-vite';

import { Prose } from './Prose.js';

const meta = {
	title: 'Components/Prose',
	component: Prose,
	tags: ['autodocs'],
	parameters: {
		layout: 'padded',
	},
	decorators: [
		(Story) => (
			<div className="mx-auto max-w-[720px]">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof Prose>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Article: Story = {
	render: (args) => (
		<Prose {...args}>
			<p>
				A sourdough starter is flour, water and patience. This guide covers the first two weeks, when most starters are
				abandoned, and links to the <a href="#feeding">feeding schedule</a> you will settle into afterwards.
			</p>
			<h2 id="getting-started">Getting started</h2>
			<p>
				Mix equal weights of wholemeal flour and lukewarm water in a clean jar. Cover it loosely and leave it somewhere{' '}
				<strong>warm but out of direct sun</strong>. Nothing visible happens on the first day, which is normal.
			</p>
			<blockquote>
				<p>The starter is ready when it doubles within six hours of a feed, not when the calendar says so.</p>
			</blockquote>
			<h2 id="feeding">Feeding</h2>
			<p>Each feed follows the same three steps:</p>
			<ol>
				<li>Discard all but a tablespoon of the starter</li>
				<li>
					Add fresh flour and water
					<ul>
						<li>50 g flour</li>
						<li>50 g water</li>
					</ul>
				</li>
				<li>Stir, cover and mark the level on the jar</li>
			</ol>
			<h3>Signs it is working</h3>
			<ul>
				<li>Bubbles through the whole jar, not only on the surface</li>
				<li>A sharp, yoghurt-like smell</li>
				<li>
					A <mark>domed top</mark> a few hours after feeding
				</li>
			</ul>
			<h4>When to start over</h4>
			<p>
				Pink or orange streaks mean the jar is contaminated. Throw it out and wash the jar with <code>hot water</code>{' '}
				before trying again.
			</p>
			<hr />
			<figure>
				<div className="bg-surface-2 border-line grid h-40 place-items-center rounded-xl border">
					<span className="text-muted text-sm">Image placeholder</span>
				</div>
				<figcaption>Day five: the first reliable rise.</figcaption>
			</figure>
			<p>After two weeks the starter can move to the fridge and a weekly feed.</p>
		</Prose>
	),
};

export const CodeAndTables: Story = {
	render: (args) => (
		<Prose {...args}>
			<h2>Baker&apos;s percentages</h2>
			<p>
				Every ingredient is written as a share of the flour weight, so a recipe scales by changing one number. Set{' '}
				<code>flour</code> and the rest follows.
			</p>
			{/* tabIndex: a scrolling region has to be reachable by keyboard */}
			{/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
			<pre tabIndex={0}>
				<code>{`function scale(flour: number) {
	return {
		water: Math.round(flour * 0.72),
		starter: Math.round(flour * 0.2),
		salt: Math.round(flour * 0.02), // a long comment that pushes this line past the edge of the block to show horizontal scrolling
	};
}`}</code>
			</pre>
			<table>
				<thead>
					<tr>
						<th>Ingredient</th>
						<th align="right">Share</th>
						<th align="right">500 g loaf</th>
						<th align="right">1 kg loaf</th>
					</tr>
				</thead>
				<tbody>
					<tr>
						<td>Flour</td>
						<td align="right">100%</td>
						<td align="right">500 g</td>
						<td align="right">1,000 g</td>
					</tr>
					<tr>
						<td>Water</td>
						<td align="right">72%</td>
						<td align="right">360 g</td>
						<td align="right">720 g</td>
					</tr>
					<tr>
						<td>Starter</td>
						<td align="right">20%</td>
						<td align="right">100 g</td>
						<td align="right">200 g</td>
					</tr>
					<tr>
						<td>Salt</td>
						<td align="right">2%</td>
						<td align="right">10 g</td>
						<td align="right">20 g</td>
					</tr>
				</tbody>
			</table>
			<p>Round to the nearest gram. Scales that read tenths are only worth it for the salt.</p>
		</Prose>
	),
};

/** Links, quotes and highlights follow the nearest scoped accent, not the page accent. */
export const ScopedAccent: Story = {
	render: (args) => (
		<div className="flex flex-col gap-8">
			{(['community', 'art-corner', 'blog', 'support', 'moderation'] as const).map((accent) => (
				<Prose key={accent} {...args} data-accent={accent}>
					<p>
						Scoped to <code>{accent}</code>: a <a href="#top">link in running text</a> and a{' '}
						<mark>highlighted phrase</mark>.
					</p>
					<blockquote>
						<p>Quotes pick up the same accent on their rule and tint.</p>
					</blockquote>
				</Prose>
			))}
		</div>
	),
};

/** Prose rules have no specificity, so classes on embedded content win (except the outer margin of the first and last child). */
export const EmbeddedContent: Story = {
	render: (args) => (
		<Prose {...args}>
			<p>The three numbers below come from a component dropped into the article.</p>
			<div className="mb-5 grid grid-cols-3 gap-3">
				{[
					['72%', 'Hydration'],
					['6 h', 'Bulk rise'],
					['230 °C', 'Oven'],
				].map(([value, label]) => (
					<div className="bg-surface border-line rounded-[14px] border px-4.5 py-4" key={label}>
						<p className="text-text mb-0 text-[26px] leading-tight font-extrabold tracking-tight">{value}</p>
						<p className="text-muted mt-1 mb-0 text-xs">{label}</p>
					</div>
				))}
			</div>
			<p>The paragraphs inside each tile keep their own margins and sizes.</p>
		</Prose>
	),
};
