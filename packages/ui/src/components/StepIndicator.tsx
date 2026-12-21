import { cx } from '../styles/cva.js';

export type StepIndicatorProps = {
	readonly className?: string;
	/** 1-based current step. */
	readonly current: number;
	readonly label?: string;
	readonly total: number;
};

/** "NEW ACCOUNT · STEP n OF m" header row with progress bars. */
export function StepIndicator({ className, current, label = 'New account', total }: StepIndicatorProps) {
	return (
		<div className={cx('mb-4 flex items-center gap-2', className)}>
			<span className="text-muted text-[10px] font-extrabold tracking-wider uppercase">
				{label} · Step {current} of {total}
			</span>
			<span className="flex-1" />
			<span className="flex gap-1">
				{Array.from({ length: total }, (_, index) => (
					<span className={cx('h-[3px] w-[18px] rounded-sm', index < current ? 'bg-accent' : 'bg-line')} key={index} />
				))}
			</span>
		</div>
	);
}
