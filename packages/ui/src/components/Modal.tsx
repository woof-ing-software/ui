import { useRef } from 'react';
import type { ReactNode } from 'react';
import {
	Dialog as RACDialog,
	Heading as RACHeading,
	Modal as RACModal,
	ModalOverlay as RACModalOverlay,
	composeRenderProps,
} from 'react-aria-components';
import type {
	DialogProps as RACDialogProps,
	HeadingProps as RACHeadingProps,
	ModalOverlayProps as RACModalOverlayProps,
} from 'react-aria-components';

import { cva, cx } from '../styles/cva.js';
import type { VariantProps } from '../styles/cva.js';

const modalOverlayStyles = cva({
	base: [
		'fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4 [background:rgba(10,7,13,0.55)]',
		'max-sm:items-end max-sm:justify-items-stretch max-sm:p-0',
		'entering:animate-in entering:fade-in entering:duration-200 entering:ease-out',
		'exiting:animate-out exiting:fade-out exiting:fill-mode-forwards exiting:duration-200 exiting:ease-in',
	],
});

const modalStyles = cva({
	base: [
		'bg-surface border-line w-full rounded-2xl border p-5.5 shadow-[0_30px_70px_rgba(0,0,0,0.6)] outline-0',
		// every modal becomes a bottom sheet on phones (13a–13e)
		'max-sm:max-h-[85dvh] max-sm:max-w-none max-sm:overflow-y-auto max-sm:rounded-b-none max-sm:rounded-t-[18px] max-sm:border-x-0 max-sm:border-b-0 max-sm:px-4.5 max-sm:pt-1.5 max-sm:pb-safe max-sm:shadow-[0_-20px_50px_rgba(0,0,0,0.5)]',
		'entering:animate-in entering:fade-in entering:duration-200 entering:ease-out sm:entering:zoom-in-95 max-sm:entering:slide-in-from-bottom-full max-sm:entering:duration-300',
		'exiting:animate-out exiting:fade-out exiting:fill-mode-forwards exiting:duration-150 exiting:ease-in sm:exiting:zoom-out-95 max-sm:exiting:slide-out-to-bottom-full max-sm:exiting:duration-200',
	],
	variants: {
		size: {
			sm: 'sm:max-w-[330px]',
			md: 'sm:max-w-[356px]',
			lg: 'sm:max-w-[420px]',
			// content that needs room across: a form with columns (xl), a side-by-side comparison (2xl)
			xl: 'sm:max-w-[640px]',
			'2xl': 'sm:max-w-[880px]',
		},
	},
	defaultVariants: {
		size: 'md',
	},
});

export type ModalProps = Omit<RACModalOverlayProps, 'children'> &
	VariantProps<typeof modalStyles> & {
		readonly 'aria-label'?: string;
		readonly children: RACDialogProps['children'];
	};

/**
 * Centered dialog over a dimmed backdrop (step-up checks, confirmations). On phones it
 * anchors to the bottom edge as a sheet — grab handle, swipe-down or Cancel to dismiss.
 *
 * `size` caps the width from `sm` up: 330, 356 (default), 420, 640 and 880px. Below `sm`
 * every size is the same full-width sheet. From `sm` up a dialog taller than the viewport
 * scrolls with the backdrop; below it the sheet scrolls, capped at 85dvh. Give long content
 * its own `max-h-*` if the dialog's heading should stay put.
 */
export function Modal({ 'aria-label': ariaLabel, children, className, size, ...props }: ModalProps) {
	const modalRef = useRef<HTMLDivElement>(null);
	const drag = useRef<{ dy: number; startY: number } | null>(null);

	return (
		<RACModalOverlay
			isDismissable
			{...props}
			className={composeRenderProps(className, (cls, renderProps) =>
				modalOverlayStyles({ ...renderProps, className: cls }),
			)}
		>
			<RACModal className={modalStyles({ size })} ref={modalRef}>
				<RACDialog aria-label={ariaLabel} className="outline-0">
					{(renderProps) => (
						<>
							<div
								aria-hidden
								className="flex h-5.5 shrink-0 cursor-grab touch-none items-center justify-center active:cursor-grabbing sm:hidden"
								onPointerDown={(event) => {
									if (!event.isPrimary) {
										return;
									}

									drag.current = { dy: 0, startY: event.clientY };
									event.currentTarget.setPointerCapture(event.pointerId);
									if (modalRef.current) {
										modalRef.current.style.transition = 'none';
									}
								}}
								onPointerMove={(event) => {
									if (!drag.current) {
										return;
									}

									// only follow downward drags — the sheet never moves up past its rest position
									drag.current.dy = Math.max(0, event.clientY - drag.current.startY);
									if (modalRef.current) {
										modalRef.current.style.transform = `translateY(${drag.current.dy}px)`;
									}
								}}
								onPointerUp={() => {
									const dy = drag.current?.dy ?? 0;
									drag.current = null;
									if (dy > 80) {
										renderProps.close();
										return;
									}

									if (modalRef.current) {
										modalRef.current.style.transition = 'transform 200ms ease';
										modalRef.current.style.transform = 'translateY(0)';
									}
								}}
								onPointerCancel={() => {
									drag.current = null;
									if (modalRef.current) {
										modalRef.current.style.transition = 'transform 200ms ease';
										modalRef.current.style.transform = 'translateY(0)';
									}
								}}
							>
								<div className="bg-text/18 h-1 w-9 rounded-full" />
							</div>
							{typeof children === 'function' ? children(renderProps) : children}
						</>
					)}
				</RACDialog>
			</RACModal>
		</RACModalOverlay>
	);
}

export function ModalHeading(props: RACHeadingProps) {
	return <RACHeading {...props} className={cx('text-[15.5px] font-bold', props.className)} slot="title" />;
}

/** Round tinted icon above a modal / auth-card heading. */
export function DialogIcon({
	children,
	className,
	tone = 'accent',
}: {
	readonly children: ReactNode;
	readonly className?: string;
	readonly tone?: 'accent' | 'danger' | 'success' | 'warning';
}) {
	const tones = {
		accent: 'bg-accent/16 text-accent-ink',
		danger: 'bg-danger/14 text-danger',
		success: 'bg-success/18 text-success',
		warning: 'bg-warning/18 text-warning',
	} as const;
	return (
		<span
			aria-hidden
			className={cx(
				'mx-auto mb-2.5 grid size-11 place-items-center rounded-full [&_svg]:size-5',
				tones[tone],
				className,
			)}
		>
			{children}
		</span>
	);
}
