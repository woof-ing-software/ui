import type { ReactNode } from 'react';

import { cx } from '../styles/cva.js';
import { Link } from './Link.js';

export type FooterLinkItem = {
	/** Names a link whose label is not text, e.g. an icon. */
	readonly 'aria-label'?: string;
	readonly href: string;
	readonly label: ReactNode;
	readonly rel?: string;
	readonly target?: string;
};

export type FooterProps = {
	/** Leading content: a site name, a copyright line. */
	readonly children?: ReactNode;
	readonly className?: string;
	readonly links?: readonly FooterLinkItem[];
	/** Name of the links' navigation landmark. (`aria-label` would name the footer itself.) */
	readonly navLabel?: string;
};

/**
 * Page footer: leading content on one side, a short row of links on the other.
 * Width and gutters match `Navbar`.
 */
export function Footer({ children, className, links = [], navLabel = 'Footer' }: FooterProps) {
	return (
		<footer className={cx('pb-safe px-safe text-muted font-sans text-xs', className)}>
			<div className="border-line mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t px-3 py-5.5 sm:px-5">
				{children ? <div>{children}</div> : null}
				{links.length > 0 ? (
					<nav aria-label={navLabel} className="ml-auto">
						<ul className="flex flex-wrap gap-x-4 gap-y-1">
							{links.map((link, index) => (
								// hrefs may repeat (placeholders, two labels for one page), and the list is static
								<li key={index}>
									<Link
										aria-label={link['aria-label']}
										href={link.href}
										rel={link.rel}
										target={link.target}
										variant="muted"
									>
										{link.label}
									</Link>
								</li>
							))}
						</ul>
					</nav>
				) : null}
			</div>
		</footer>
	);
}
