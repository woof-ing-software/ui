import type { ReactNode } from 'react';
import { TextField as RACTextField, composeRenderProps } from 'react-aria-components';
import type { TextFieldProps as RACTextFieldProps, ValidationResult } from 'react-aria-components';

import { cx } from '../styles/cva.js';
import { Description, FieldError, Input, Label } from './Field.js';

export type TextFieldProps = Omit<RACTextFieldProps, 'children'> & {
	/**
	 * Not accepted. Unlike react-aria-components' own `TextField`, this one renders its label, input
	 * and error itself, from the props below. Composed `<Label>`, `<Input>` or `<FieldError>` children
	 * would never render, so passing any in JSX is a type error.
	 */
	children?: never;
	description?: ReactNode;
	/**
	 * Replaces the validation message. Shown only while the field is invalid. For an error that comes
	 * from a server, pass `isInvalid` only while that error stands (`error ? true : undefined`: a
	 * `false` hides the field's own validation) and clear the error when the value changes. Or give
	 * the field a `name` and use react-aria-components' `<Form validationErrors>`.
	 */
	errorMessage?: string | ((validation: ValidationResult) => string);
	label?: ReactNode;
	placeholder?: string;
};

/**
 * A labelled text input, driven by props: `label`, `description`, `placeholder`, `errorMessage`.
 * It takes no children. Props for the input itself (`type`, `autoComplete`, `inputMode`, `name`)
 * go on the field too.
 *
 * ```tsx
 * <TextField label="Email" placeholder="you@example.com" type="email" isRequired />
 * <TextField label="Code" autoComplete="one-time-code" isInvalid={error ? true : undefined} errorMessage={error} />
 * ```
 *
 * For a different anatomy, compose react-aria-components' `TextField` with this library's `Label`,
 * `Input`, `Description` and `FieldError`.
 */
export function TextField({ label, description, errorMessage, placeholder, ...props }: TextFieldProps) {
	return (
		<RACTextField
			{...props}
			className={composeRenderProps(props.className, (className) => cx('flex flex-col gap-1.5', className))}
		>
			{label ? <Label>{label}</Label> : null}
			{description ? <Description>{description}</Description> : null}
			<Input placeholder={placeholder} />
			<FieldError>{errorMessage}</FieldError>
		</RACTextField>
	);
}
