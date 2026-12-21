import type { CSSProperties } from 'react';

/** Inline styles that may also set CSS custom properties, e.g. `{ '--accent': colour }` to scope an accent. */
export type StyleWithVars = CSSProperties & Readonly<Record<`--${string}`, number | string>>;
