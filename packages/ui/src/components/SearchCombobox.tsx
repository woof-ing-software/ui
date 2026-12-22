import { ArrowRight, LoaderCircle, Search } from 'lucide-react';
import { useContext, useRef, useState } from 'react';
import type { ReactElement, ReactNode, Ref } from 'react';
import {
	ButtonContext,
	Collection,
	ComboBoxStateContext,
	Header,
	ComboBox as RACComboBox,
	Input as RACInput,
	ListBox as RACListBox,
	ListBoxItem as RACListBoxItem,
	ListBoxSection as RACListBoxSection,
	Text,
} from 'react-aria-components';
import type { Key } from 'react-aria-components';

import { cx } from '../styles/cva.js';
import { readScopedTokens } from '../styles/scoped-tokens.js';
import type { StyleWithVars } from '../styles/style-props.js';
import { Popover } from './Popover.js';

const SEE_ALL_KEY = 'search-combobox-see-all';

// a step darker than accent-ink, which is under 4.5:1 at this size on the light theme
const ACCENT_TEXT = '[color:color-mix(in_srgb,var(--accent)_calc(var(--ink-mix)*0.75),var(--text))]';
const ROW =
	'border-line cursor-pointer border-t no-underline outline-0 transition-colors hover:bg-text/5 focus:bg-accent/15';

export type SearchComboboxProps<TItem extends { readonly id: Key }> = {
	/**
	 * Controls shown after the input, e.g. a button that closes a collapsible search field. Put them
	 * here, not beside the component: while results are open react-aria hides everything outside the
	 * input and the dropdown from assistive technology, and only this slot is kept reachable.
	 * react-aria renders a combobox's children twice, so a mount effect in here runs twice.
	 */
	readonly after?: ReactNode;
	readonly 'aria-label': string;
	/** Focuses the input on mount. With a query already in `inputValue` that also opens the dropdown. */
	readonly autoFocus?: boolean;
	/** Renders one result as a `SearchComboboxItem`. */
	children(item: TItem): ReactElement;
	readonly className?: string;
	/** Shown when a query has no results. */
	readonly emptyMessage?: ReactNode;
	/** Heading above the results, e.g. what was matched. */
	readonly heading?: ReactNode;
	/** Ref to the `input` element, e.g. to focus it from a shortcut. */
	readonly inputRef?: Ref<HTMLInputElement>;
	readonly inputValue: string;
	/**
	 * Shows a spinner and dims the results still listed from the previous query, or shows
	 * `loadingMessage` when there are none.
	 */
	readonly isLoading?: boolean;
	/** Results for the current query, already filtered and ordered. */
	readonly items: Iterable<TItem>;
	readonly loadingMessage?: ReactNode;
	/** Called when the input gains focus, e.g. to start loading a search index. */
	onFocus?(): void;
	/** Submits the query under this name when the box sits in a `form`. */
	readonly name?: string;
	onInputChange(value: string): void;
	/**
	 * Called with the query when Enter is pressed with no result highlighted and the query is
	 * not blank, and when the "see all" row is chosen, unless that row is a link.
	 */
	onSubmit?(query: string): void;
	readonly placeholder?: string;
	/**
	 * Makes the "see all" row a link. Enter in the input still goes through `onSubmit`, so pass
	 * both. With neither, there is no "see all" row.
	 */
	readonly seeAllHref?: string;
	readonly seeAllLabel?: string;
};

type SearchInputProps = Pick<
	SearchComboboxProps<{ readonly id: Key }>,
	'autoFocus' | 'inputRef' | 'isLoading' | 'onFocus' | 'onSubmit' | 'placeholder'
>;

function SearchInput(props: SearchInputProps) {
	// Whether a result was highlighted when Enter went down. react-aria's own handler runs before
	// ours and clears the highlight as it opens the result, so it has to be read on the way in.
	const hadHighlight = useRef(false);
	return (
		<div className="relative min-w-0 flex-1">
			<Search
				aria-hidden
				className="text-muted pointer-events-none absolute top-1/2 left-3 size-[15px] -translate-y-1/2"
			/>
			<RACInput
				autoFocus={props.autoFocus}
				className={cx(
					'bg-text/7 border-line text-text placeholder:text-muted h-8.5 w-full rounded-full border pr-8.5 pl-8.25 font-sans text-[13px] outline-0 transition-colors',
					'focus:bg-surface focus:[border-color:color-mix(in_srgb,var(--accent)_45%,var(--line))]',
					'outline-accent focus-visible:outline-2 [&:focus-visible:not([data-focused])]:outline-2 -outline-offset-1',
				)}
				enterKeyHint="search"
				onFocus={() => props.onFocus?.()}
				onKeyDown={(event) => {
					// Enter on a highlighted result is react-aria's to handle; Enter on none runs the search
					if (event.key !== 'Enter' || event.nativeEvent.isComposing || !props.onSubmit) {
						return;
					}

					// A held key repeats. The first press already submitted or opened a result, so the
					// repeats do nothing, and must not submit an enclosing form either.
					if (event.repeat) {
						event.preventDefault();
						return;
					}

					const query = event.currentTarget.value;
					if (hadHighlight.current || query.trim() === '') {
						return;
					}

					// handled here, so an enclosing form must not submit as well
					event.preventDefault();
					props.onSubmit(query);
				}}
				onKeyDownCapture={(event) => {
					// a repeat keeps what the first press saw: by then react-aria has closed the list
					if (event.key === 'Enter' && !event.repeat) {
						hadHighlight.current = event.currentTarget.hasAttribute('aria-activedescendant');
					}
				}}
				placeholder={props.placeholder}
				ref={props.inputRef}
			/>
			{props.isLoading ? (
				<LoaderCircle
					aria-hidden
					className="text-muted absolute top-1/2 right-3 size-3.5 -translate-y-1/2 animate-spin motion-reduce:animate-none"
				/>
			) : null}
		</div>
	);
}

/**
 * Keeps the `after` controls usable beside an open list.
 *
 * `data-react-aria-top-layer` is a react-aria internal (it is how toasts stay reachable): its
 * hide-outside pass skips elements that carry it. It also exempts them from outside-press and
 * focus-containment checks, so it is set only while this list is open, or the controls would
 * stay live behind an unrelated modal. Recheck it when react-aria-components is upgraded.
 *
 * The context reset stops a button in the slot from becoming the combobox's own trigger, which
 * react-aria would otherwise make of any Button inside a ComboBox.
 */
function AfterSlot(props: { readonly children: ReactNode }) {
	const isOpen = useContext(ComboBoxStateContext)?.isOpen ?? false;
	return (
		<span className="contents" data-react-aria-top-layer={isOpen ? 'true' : undefined}>
			<ButtonContext.Provider value={null}>{props.children}</ButtonContext.Provider>
		</span>
	);
}

/**
 * Search box with a dropdown of results, built on react-aria's ComboBox: arrow keys move
 * through results, Enter opens the highlighted one, Escape closes.
 *
 * It holds no search logic. The caller owns the query (`inputValue`) and passes the
 * results for it as `items`. The dropdown opens once the query is not blank.
 */
export function SearchCombobox<TItem extends { readonly id: Key }>(props: SearchComboboxProps<TItem>) {
	const {
		emptyMessage = 'No results',
		heading,
		inputValue,
		isLoading = false,
		loadingMessage = 'Searching…',
		seeAllHref,
		seeAllLabel = 'See all results',
	} = props;
	const hasQuery = inputValue.trim() !== '';
	const results = hasQuery ? [...props.items] : [];
	const hasSeeAll = seeAllHref !== undefined || props.onSubmit !== undefined;
	const rootRef = useRef<HTMLDivElement>(null);
	const [scope, setScope] = useState<StyleWithVars>();

	return (
		<RACComboBox
			allowsCustomValue
			// a blank query has nothing to show, so the dropdown stays shut until there is one
			allowsEmptyCollection={hasQuery}
			aria-label={props['aria-label']}
			className={cx('flex items-center gap-1', props.className)}
			// results arrive filtered; without this react-aria filters them again by text
			defaultFilter={() => true}
			inputValue={inputValue}
			menuTrigger="focus"
			name={props.name}
			onInputChange={(value) => props.onInputChange(value)}
			onOpenChange={(isOpen) => {
				// the dropdown is portalled out of any scoped accent or theme around the box
				if (isOpen && rootRef.current) {
					setScope(readScopedTokens(rootRef.current));
				}
			}}
			ref={rootRef}
			shouldFocusWrap
		>
			<SearchInput
				autoFocus={props.autoFocus}
				inputRef={props.inputRef}
				isLoading={isLoading}
				onFocus={() => props.onFocus?.()}
				onSubmit={(query) => props.onSubmit?.(query)}
				placeholder={props.placeholder}
			/>
			{props.after ? <AfterSlot>{props.after}</AfterSlot> : null}
			<Popover
				className="w-[400px] max-w-[calc(100vw-1.5rem)] min-w-(--trigger-width) overflow-hidden"
				offset={10}
				style={scope}
			>
				<RACListBox
					className="max-h-[inherit] overflow-auto outline-0"
					renderEmptyState={() => (
						<p className="text-muted px-3.5 py-4 text-center font-sans text-[13px]">
							{isLoading ? loadingMessage : emptyMessage}
						</p>
					)}
				>
					{results.length > 0 ? (
						<>
							<RACListBoxSection
								aria-label={heading ? undefined : props['aria-label']}
								className={isLoading ? 'opacity-55 transition-opacity' : 'transition-opacity'}
							>
								{heading ? (
									<Header className="text-muted px-3.5 pt-2.5 pb-2 font-sans text-[11px] font-extrabold tracking-[0.07em] uppercase">
										{heading}
									</Header>
								) : null}
								<Collection items={results}>{(item) => props.children(item)}</Collection>
							</RACListBoxSection>
							{hasSeeAll ? (
								<RACListBoxItem
									className={cx(
										ROW,
										ACCENT_TEXT,
										'flex items-center justify-center gap-1.5 p-2.75 font-sans text-[12.5px] font-semibold',
									)}
									href={seeAllHref}
									id={SEE_ALL_KEY}
									onAction={seeAllHref ? undefined : () => props.onSubmit?.(inputValue)}
									textValue={seeAllLabel}
								>
									{seeAllLabel}
									<ArrowRight aria-hidden className="size-3.5" />
								</RACListBoxItem>
							) : null}
						</>
					) : null}
				</RACListBox>
			</Popover>
		</RACComboBox>
	);
}

export type SearchComboboxItemProps = {
	/** Title of the result. Wrap the matched part in `<mark>` to highlight it. */
	readonly children: ReactNode;
	/** Secondary line under the title. */
	readonly description?: ReactNode;
	readonly id?: Key;
	/** Decorative thumbnail. An `img` inside is cropped to fit. */
	readonly media?: ReactNode;
	/** The result as plain text, for assistive technology. */
	readonly textValue: string;
	// a result has to open something: one that did neither would be "selected" and replace the query
} & (
	| {
			/** Opens the result as a link. */
			readonly href: string;
			onAction?(): void;
	  }
	| {
			readonly href?: undefined;
			/** Opens the result from a handler, for results that are not links. */
			onAction(): void;
	  }
);

export function SearchComboboxItem(props: SearchComboboxItemProps) {
	const { children, description, media } = props;
	return (
		<RACListBoxItem
			className={cx(ROW, 'text-text flex items-center gap-2.75 px-3.5 py-2.25 font-sans')}
			href={props.href}
			id={props.id}
			onAction={props.onAction ? () => props.onAction?.() : undefined}
			textValue={props.textValue}
		>
			{media ? (
				<span
					aria-hidden
					className="bg-surface-2 size-9 shrink-0 overflow-hidden rounded-[9px] [&_img]:size-full [&_img]:object-cover"
				>
					{media}
				</span>
			) : null}
			<span className="min-w-0">
				<Text
					className="[&_mark]:bg-accent/35 block truncate text-[13px] font-semibold [&_mark]:rounded-[3px] [&_mark]:px-0.5 [&_mark]:text-inherit"
					slot="label"
				>
					{children}
				</Text>
				{description ? (
					<Text className="text-muted mt-px block truncate text-[11.5px]" slot="description">
						{description}
					</Text>
				) : null}
			</span>
		</RACListBoxItem>
	);
}
