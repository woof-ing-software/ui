import { useEffect, useState } from 'react';

export type ScrollSpyOptions = {
	/** Stops listening, e.g. while the caller controls the active id itself. */
	readonly isDisabled?: boolean;
	/**
	 * Distance from the top of the viewport, in px, at which an element counts as reached.
	 * Keep it at or above the elements' scroll margin, so a jump to an anchor marks it.
	 */
	readonly offset?: number;
};

/**
 * Tracks which of the elements with the given ids the reader has scrolled to: the last
 * one whose top has passed `offset`, or the first before any has. At the end of the page
 * it is the element named by the URL hash if that is on screen, otherwise the last.
 * Ids without an element are skipped. Follows document scroll. Returns `null` on the
 * server and before mount.
 */
export function useScrollSpy(ids: readonly string[], { isDisabled = false, offset = 96 }: ScrollSpyOptions = {}) {
	const [activeId, setActiveId] = useState<string | null>(null);
	// a new array with the same ids must not restart the listeners
	const idKey = ids.join('\n');

	useEffect(() => {
		const idList = idKey ? idKey.split('\n') : [];
		if (isDisabled || idList.length === 0) {
			return;
		}

		let frame = 0;
		const update = () => {
			frame = 0;
			// heading ids are not always valid selectors (a leading digit, a dot)
			// eslint-disable-next-line unicorn/prefer-query-selector
			const targets = idList.map((id) => ({ id, top: document.getElementById(id)?.getBoundingClientRect().top }));
			const present = targets.filter((target) => target.top !== undefined);
			const page = document.documentElement;
			const atEnd =
				page.scrollHeight > globalThis.innerHeight &&
				globalThis.innerHeight + globalThis.scrollY >= page.scrollHeight - 2;

			let current = present[0]?.id ?? null;
			if (atEnd) {
				// Short closing sections never reach the offset line. Mark the one the reader just
				// jumped to if it is on screen, otherwise the last.
				const hashId = decodeURIComponent(globalThis.location.hash.slice(1));
				const jumped = present.find((target) => target.id === hashId && target.top! < globalThis.innerHeight);
				current = jumped?.id ?? present.at(-1)?.id ?? null;
			} else {
				for (const target of present) {
					if (target.top! <= offset) {
						current = target.id;
					}
				}
			}

			setActiveId(current);
		};

		const schedule = () => {
			if (frame === 0) {
				frame = requestAnimationFrame(update);
			}
		};

		update();
		globalThis.addEventListener('scroll', schedule, { passive: true });
		globalThis.addEventListener('resize', schedule);
		globalThis.addEventListener('hashchange', schedule);
		// content that changes height after mount (images loading) moves headings without a scroll event
		const observer = new ResizeObserver(schedule);
		observer.observe(document.body);
		return () => {
			cancelAnimationFrame(frame);
			observer.disconnect();
			globalThis.removeEventListener('scroll', schedule);
			globalThis.removeEventListener('resize', schedule);
			globalThis.removeEventListener('hashchange', schedule);
		};
	}, [idKey, isDisabled, offset]);

	return activeId;
}
