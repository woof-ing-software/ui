import { useState } from 'react';

import { Button } from '../Button.js';
import { CheckIcon, PasskeyIcon } from '../icons/glyphs.js';
import { InputBox } from '../InputBox.js';
import { DialogIcon } from '../Modal.js';
import { AuthCard } from './AuthCard.js';

/** Post-sign-in interstitial (1j): "Maybe later" snoozes it. */
export function PasskeyNudgeCard(props: { onLater(): void; onSetUp(): void }) {
	return (
		<AuthCard className="max-w-[376px]">
			<DialogIcon className="size-12">
				<PasskeyIcon className="size-[22px]" />
			</DialogIcon>
			<h3 className="m-0 text-center text-[17px] font-bold">Skip the codes next time</h3>
			<p className="text-muted mx-1 mt-2 mb-4.5 text-center text-[13px] text-pretty">
				A passkey signs you in with one tap on this device. No codes to type, and it keeps working even when Discord or
				Google don’t.
			</p>
			<Button className="w-full max-sm:h-12" onPress={() => props.onSetUp()} size="lg">
				Set up a passkey
			</Button>
			<Button className="mt-2 w-full" onPress={() => props.onLater()} variant="ghost">
				Maybe later
			</Button>
			<p className="text-muted mt-3 text-center text-[11.5px]">We’ll ask again another time — not every time.</p>
		</AuthCard>
	);
}

/** After WebAuthn succeeds (1k): name prefilled from the device, preselected. */
export function PasskeyNameCard(props: { readonly defaultName: string; onSave(name: string): void }) {
	const { defaultName } = props;
	const [name, setName] = useState(defaultName);

	return (
		<AuthCard className="max-w-[344px]">
			<h3 className="m-0 text-[15.5px] font-bold">Name this passkey</h3>
			<p className="text-muted mt-1 mb-3.5 text-[12.5px]">So you can recognize it later in Security settings.</p>
			<InputBox aria-label="Passkey name" autoFocus onChange={setName} selectOnFocus tone="active" value={name} />
			<p className="text-muted mt-1.5 px-0.5 text-[11.5px]">Prefilled from this device — just type to replace it.</p>
			<Button className="mt-4 w-full" isDisabled={!name.trim()} onPress={() => props.onSave(name.trim())} size="md">
				Save name
			</Button>
		</AuthCard>
	);
}

/** Success state (1l). */
export function PasskeySavedCard(props: { readonly name: string; onDone(): void }) {
	const { name } = props;
	return (
		<AuthCard className="max-w-[344px] text-center">
			<DialogIcon tone="success">
				<CheckIcon className="size-[22px]" />
			</DialogIcon>
			<h3 className="m-0 text-[15.5px] font-bold">Passkey added</h3>
			<p className="text-muted mt-1.5 text-[12.5px]">“{name}” is ready. Next sign-in is one tap.</p>
			<Button className="mx-auto mt-4" onPress={() => props.onDone()} variant="secondary">
				Done
			</Button>
		</AuthCard>
	);
}
