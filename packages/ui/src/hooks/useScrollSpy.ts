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
 * one whose top has passed `offset`, the first before any has, the last at the end of
 * the page. Follows document scroll. Returns `null` on the server and before mount.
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
			const page = document.documentElement;
			let current = idList[0] ?? null;
			if (
				globalThis.innerHeight + globalThis.scrollY >= page.scrollHeight - 2 &&
				page.scrollHeight > globalThis.innerHeight
			) {
				// a short last section never reaches the offset line
				current = idList.at(-1) ?? null;
			} else {
				for (const id of idList) {
					// heading ids are not always valid selectors (a leading digit, a dot)
					// eslint-disable-next-line unicorn/prefer-query-selector
					const element = document.getElementById(id);
					if (element && element.getBoundingClientRect().top <= offset) {
						current = id;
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
		return () => {
			cancelAnimationFrame(frame);
			globalThis.removeEventListener('scroll', schedule);
			globalThis.removeEventListener('resize', schedule);
		};
	}, [idKey, isDisabled, offset]);

	return activeId;
}
