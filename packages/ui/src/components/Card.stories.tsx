import type { Meta, StoryObj } from '@storybook/react-vite';

import { Badge } from './Badge.js';
import { Card, CardLink } from './Card.js';
import { Link } from './Link.js';

const meta = {
	title: 'Components/Card',
	component: Card,
	tags: ['autodocs'],
	parameters: {
		layout: 'padded',
	},
	args: {
		children: 'Card content',
	},
} satisfies Meta<typeof Card>;

export default meta;

type Story = StoryObj<typeof meta>;

function Body({ href, title }: { readonly href?: string; readonly title: string }) {
	return (
		<>
			<h3 className="text-base leading-snug font-bold">{href ? <CardLink href={href}>{title}</CardLink> : title}</h3>
			<p className="text-muted mt-1.5 text-[13px] leading-normal">
				A short walk with a steady climb, a lake at the halfway point and shade for most of the way.
			</p>
		</>
	);
}

export const Variants: Story = {
	render: (args) => (
		<div className="grid max-w-3xl grid-cols-2 gap-4">
			<Card {...args} variant="surface">
				<Body title="Surface" />
			</Card>
			<Card {...args} variant="tinted">
				<Body title="Tinted" />
			</Card>
			<Card {...args} variant="highlight">
				<Body title="Highlight" />
			</Card>
			<Card {...args} className="grid place-items-center text-center text-[13px]" variant="dashed">
				Nothing here yet. Check back soon.
			</Card>
		</div>
	),
};

const TRAILS = [
	{ title: 'Lake loop from the north car park', meta: '4.2 km · easy', tag: 'Lakes' },
	{ title: 'Ridge path to the old lookout', meta: '9.8 km · moderate', tag: 'Ridges' },
	{ title: 'River walk through the beech wood', meta: '6.1 km · easy', tag: 'Woods' },
] as const;

/**
 * `hasCardLink` with a `CardLink` in the title: a click anywhere follows it, hover lifts the card and
 * keyboard focus rings it, and assistive technology hears the title as the link, not the whole card.
 * The `title` on the first link is the tooltip for the whole card.
 */
export const WithCardLink: Story = {
	render: (args) => (
		<ul className="grid max-w-4xl grid-cols-3 gap-3.5">
			{TRAILS.map((trail, index) => (
				<li className="flex" key={trail.title}>
					<Card {...args} as="article" className="flex w-full flex-col" hasCardLink padding="none">
						<div aria-hidden className="h-32 [background:linear-gradient(160deg,var(--accent),var(--surface-2))]" />
						<div className="flex flex-1 flex-col gap-2 px-4 pt-3.5 pb-4">
							<Badge className="self-start">{trail.tag}</Badge>
							<h3 className="text-[15.5px] leading-snug font-bold tracking-tight">
								<CardLink href="#" title={index === 0 ? 'Walked by the whole group' : undefined}>
									{trail.title}
								</CardLink>
							</h3>
							<p className="text-muted mt-auto pt-1 text-xs">{trail.meta}</p>
						</div>
					</Card>
				</li>
			))}
		</ul>
	),
};

/** Each variant with a `CardLink`. The last card raises a second link above the stretched one. */
export const CardLinkVariants: Story = {
	render: (args) => (
		<div className="grid max-w-3xl grid-cols-2 gap-4">
			{(['surface', 'tinted', 'highlight', 'dashed'] as const).map((variant) => (
				<Card key={variant} {...args} as="article" hasCardLink variant={variant}>
					<h3 className="text-base leading-snug font-bold">
						<CardLink href="#">{variant}</CardLink>
					</h3>
					<p className="text-muted mt-1.5 text-[13px] leading-normal">Hover or focus the card.</p>
					{variant === 'dashed' ? (
						<p className="relative z-10 mt-2 text-[13px]">
							<Link href="#" variant="default">
								A second link
							</Link>
						</p>
					) : null}
				</Card>
			))}
		</div>
	),
};

/** A static card around a card with a link: only the inner card reacts to hover and focus. */
export const Nested: Story = {
	render: (args) => (
		<Card {...args} aria-labelledby="card-nested-title" as="section" className="max-w-sm" variant="tinted">
			<h3 className="text-base font-bold" id="card-nested-title">
				Lakes
			</h3>
			<p className="text-muted mt-1 mb-3 text-[13px]">Flat walks around water.</p>
			<Card as="article" hasCardLink padding="sm">
				<h4 className="text-sm font-bold">
					<CardLink href="#">Lake loop from the north car park</CardLink>
				</h4>
				<p className="text-muted mt-1 text-xs">4.2 km · easy</p>
			</Card>
		</Card>
	),
};

/** With `href` the whole card is one link, named by everything in it. Keep that for short cards. */
export const AsLink: Story = {
	render: (args) => (
		<div className="grid max-w-3xl grid-cols-3 gap-3.5">
			{TRAILS.map((trail) => (
				<Card key={trail.title} {...args} href="#" padding="sm">
					<span className="text-sm font-bold">{trail.tag}</span>
				</Card>
			))}
		</div>
	),
};

/** Tinted and highlight cards follow the nearest scoped accent, set here by `data-accent` and by a `--accent` in `style`. */
export const ScopedAccent: Story = {
	render: (args) => (
		<div className="grid max-w-4xl grid-cols-3 gap-3.5">
			{(['community', 'art-corner', 'support'] as const).map((accent) => (
				<div className="flex flex-col gap-3.5" data-accent={accent} key={accent}>
					<Card {...args} hasCardLink variant="tinted">
						<Body href="#" title={`Tinted, ${accent}`} />
					</Card>
					<Card {...args} hasCardLink variant="highlight">
						<Body href="#" title={`Highlight, ${accent}`} />
					</Card>
				</div>
			))}
			<Card {...args} className="col-span-3" style={{ '--accent': 'var(--accent-moderation)' }} variant="tinted">
				<Body title="Tinted, custom --accent" />
			</Card>
		</div>
	),
};

export const Padding: Story = {
	render: (args) => (
		<div className="flex max-w-3xl items-start gap-4">
			{(['none', 'sm', 'md', 'lg'] as const).map((padding) => (
				<Card key={padding} {...args} padding={padding}>
					<span className="bg-accent/16 text-text block rounded-md px-3 py-2 text-xs font-bold">{padding}</span>
				</Card>
			))}
		</div>
	),
};

/** `as` picks the element of a static card, here a list of `article`s. */
export const Semantics: Story = {
	render: (args) => (
		<div className="flex max-w-md flex-col gap-3">
			<Card {...args} aria-labelledby="card-semantics-title" as="article">
				<h3 className="text-base font-bold" id="card-semantics-title">
					Trail conditions
				</h3>
				<p className="text-muted mt-1.5 text-[13px]">Dry underfoot. The footbridge at the weir is open again.</p>
			</Card>
		</div>
	),
};
