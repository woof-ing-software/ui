import { cx } from '../styles/cva.js';
import { PawIcon } from './navbar/icons.js';

export type WordmarkProps = {
	readonly className?: string;
	readonly size?: 'md' | 'sm';
};

/** Paw + "woof.ing" logotype in the accent, like the mocks. */
export function Wordmark({ className, size = 'md' }: WordmarkProps) {
	return (
		<span className={cx('inline-flex items-center gap-1.5', className)}>
			<PawIcon className={cx('text-accent-text', size === 'md' ? 'size-[23px]' : 'size-[19px]')} />
			<span className={cx('font-rounded font-extrabold tracking-tight', size === 'md' ? 'text-xl' : 'text-[15px]')}>
				woof<b className="text-accent-text">.ing</b>
			</span>
		</span>
	);
}
