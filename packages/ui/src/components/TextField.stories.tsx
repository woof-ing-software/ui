import type { Meta, StoryObj } from '@storybook/react-vite';
import { TextField as RACTextField } from 'react-aria-components';

import { Button } from './Button.js';
import { Description, FieldError, Input, Label } from './Field.js';
import { TextField } from './TextField.js';
import type { TextFieldProps } from './TextField.js';

// Children must stay a type error: this stops compiling if `TextField` accepts them again.
void ({
	// @ts-expect-error TextField takes props, not composed children
	children: 'Email',
} satisfies TextFieldProps);

const meta = {
	title: 'Components/TextField',
	component: TextField,
	tags: ['autodocs'],
	args: {
		label: 'Display name',
		placeholder: 'Riza',
	},
	decorators: [(Story) => <div className="w-72">{Story()}</div>],
} satisfies Meta<typeof TextField>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithDescription: Story = {
	args: {
		description: 'Shown on your profile and next to your posts.',
	},
};

export const Invalid: Story = {
	render: (args) => (
		<form className="flex flex-col items-start gap-3">
			<TextField {...args} isRequired label="Email" type="email" errorMessage="Enter a valid email address." />
			<Button type="submit" size="sm">
				Continue
			</Button>
		</form>
	),
};

export const Disabled: Story = {
	args: {
		isDisabled: true,
		defaultValue: 'riza@woof.ing',
		label: 'Email',
	},
};

/** Props for the input itself go on the field: `type`, `autoComplete`, `inputMode`, `name`. */
export const InputProps: Story = {
	args: {
		autoComplete: 'one-time-code',
		inputMode: 'numeric',
		label: 'Authenticator code',
		name: 'code',
		placeholder: '123456',
	},
};

/**
 * `errorMessage` shows only while the field is invalid. For a server error pass `isInvalid` while
 * the error stands, and clear the error when the value changes.
 */
export const ServerError: Story = {
	args: {
		defaultValue: 'WXYZ6789',
		errorMessage: 'That code has expired. Request a new one.',
		isInvalid: true,
		label: 'Sign-in code',
		placeholder: 'ABCD2345',
	},
};

/**
 * `TextField` takes no children. For an anatomy it does not cover, compose react-aria-components'
 * own `TextField` with this library's parts.
 */
export const CustomAnatomy: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<RACTextField className="flex flex-col gap-1.5" isInvalid>
			<div className="flex items-baseline justify-between">
				<Label>Username</Label>
				<Description>2–32 characters</Description>
			</div>
			<Input placeholder="yourname" />
			<FieldError>That name is taken.</FieldError>
		</RACTextField>
	),
};
