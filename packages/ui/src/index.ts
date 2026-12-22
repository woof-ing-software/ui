export { Avatar } from './components/Avatar.js';
export type { AvatarProps } from './components/Avatar.js';
export { Badge } from './components/Badge.js';
export type { BadgeProps } from './components/Badge.js';
export { Checkbox } from './components/Checkbox.js';
export type { CheckboxProps } from './components/Checkbox.js';
export { CodeInput } from './components/CodeInput.js';
export type { CodeInputProps } from './components/CodeInput.js';
export { DialogIcon, Modal, ModalHeading } from './components/Modal.js';
export type { ModalProps } from './components/Modal.js';
export { InputBox } from './components/InputBox.js';
export type { InputBoxProps } from './components/InputBox.js';
export { NoticeBox } from './components/NoticeBox.js';
export type { NoticeBoxProps } from './components/NoticeBox.js';
export { OrDivider } from './components/OrDivider.js';
export { ProviderButton } from './components/ProviderButton.js';
export type { ProviderButtonProps } from './components/ProviderButton.js';
export { StepIndicator } from './components/StepIndicator.js';
export type { StepIndicatorProps } from './components/StepIndicator.js';
export { Wordmark } from './components/Wordmark.js';
export type { WordmarkProps } from './components/Wordmark.js';

// auth flow screens
export { AuthCard, AuthCardFooter } from './components/auth/AuthCard.js';
export type { AuthCardProps } from './components/auth/AuthCard.js';
export { CalendarPanel } from './components/auth/CalendarPanel.js';
export type { CalendarDate, CalendarPanelProps, WeekStart } from './components/auth/CalendarPanel.js';
export { ChallengeCard } from './components/auth/ChallengeCard.js';
export type { ChallengeCardProps, ChallengeMethods } from './components/auth/ChallengeCard.js';
export {
	AgreementsStep,
	BirthdayStep,
	EmailCodeStep,
	EmailConflictStep,
	EmailConsentStep,
	UsernameStep,
} from './components/auth/OnboardingSteps.js';
export type { AgreementDoc } from './components/auth/OnboardingSteps.js';
export { PasskeyNameCard, PasskeyNudgeCard, PasskeySavedCard } from './components/auth/PasskeyNudge.js';
export { SignInCard } from './components/auth/SignInCard.js';
export type { SignInCardProps, SignInProvider } from './components/auth/SignInCard.js';

// account app-in-an-app
export { AccountPanel } from './components/account/AccountPanel.js';
export type { AccountPanelProps } from './components/account/AccountPanel.js';
export type { AccountAction, AccountPanelHandlers, PanelFlow, SuspensionTarget } from './components/account/context.js';
export {
	AddDomainDialog,
	AddProfileLinkDialog,
	ChangeUsernameDialog,
	ConfirmDialog,
	RecoveryCodesDialog,
	RenameMeaningDialog,
	StepUpDialog,
	SuccessDialog,
	SuspensionReasonDialog,
	TotpRequiredDialog,
	UnsavedBar,
	VerifyDomainDialog,
} from './components/account/modals.js';
export type * from './components/account/types.js';

// brand marks + a few glyphs hosts need for data props
export {
	AppleIcon,
	BlueskyIcon,
	DiscordIcon,
	GoogleIcon,
	KofiIcon,
	MastodonIcon,
	PatreonIcon,
	PayPalIcon,
	XIcon,
} from './components/icons/brands.js';
export { AppWindowIcon, MailIcon, MonitorIcon, PasskeyIcon, SmartphoneIcon } from './components/icons/glyphs.js';
export { Button, IconButton } from './components/Button.js';
export type { ButtonProps, IconButtonProps } from './components/Button.js';
export { Description, FieldError, Input, Label } from './components/Field.js';
export { inputStyles } from './components/Field.styles.js';
export { Link } from './components/Link.js';
export type { LinkProps } from './components/Link.js';
export { Menu, MenuItem, MenuSeparator } from './components/Menu.js';
export type { MenuItemProps, MenuProps } from './components/Menu.js';
export { Popover, PopoverDialog } from './components/Popover.js';
export { popoverStyles } from './components/Popover.styles.js';
export type { PopoverProps } from './components/Popover.js';
export { SegmentedControl } from './components/SegmentedControl.js';
export type { SegmentedControlOption, SegmentedControlProps } from './components/SegmentedControl.js';
export { Select, SelectItem } from './components/Select.js';
export type { SelectProps } from './components/Select.js';
export { Separator } from './components/Separator.js';
export { Sheet } from './components/Sheet.js';
export { sheetOverlayStyles, sheetStyles } from './components/Sheet.styles.js';
export type { SheetProps } from './components/Sheet.js';
export { Switch } from './components/Switch.js';
export type { SwitchProps } from './components/Switch.js';
export { TextField } from './components/TextField.js';
export type { TextFieldProps } from './components/TextField.js';
export { AppMenu, AppSelector } from './components/navbar/AppSelector.js';
export { AppShell } from './components/navbar/AppShell.js';
export type { AppMenuProps, AppSelectorProps } from './components/navbar/AppSelector.js';
export { useMediaQuery } from './hooks/useMediaQuery.js';
export { Navbar, NavbarBrand, NavbarCrumb, NavbarSpacer } from './components/navbar/Navbar.js';
export { NavbarAccount } from './components/navbar/NavbarAccount.js';
export type { NavbarAccountProps } from './components/navbar/NavbarAccount.js';
export { NavbarNotifications } from './components/navbar/NavbarNotifications.js';
export type { NavbarNotificationsProps } from './components/navbar/NavbarNotifications.js';
export { DeviceSettingsPane, NavbarSettings } from './components/navbar/NavbarSettings.js';
export type { DeviceSettingsPaneProps, LocaleOption, NavbarSettingsProps } from './components/navbar/NavbarSettings.js';
export { NavbarVisitor } from './components/navbar/NavbarVisitor.js';
export type { NavbarVisitorProps, VisitorAppLink } from './components/navbar/NavbarVisitor.js';
export {
	BellIcon,
	CampfireIcon,
	ChevronDownIcon,
	GearIcon,
	LifebuoyIcon,
	NewspaperIcon,
	PaletteIcon,
	PawIcon,
	ShieldIcon,
	SignOutIcon,
	SlidersIcon,
	UserIcon,
} from './components/navbar/icons.js';
export type { DeviceSettings, NavApp, NavNotification, NavUser } from './components/navbar/types.js';
export { cva, cx } from './styles/cva.js';
export type { VariantProps } from './styles/cva.js';
export { focusRing } from './styles/focus-ring.js';

// re-exported so consumers compose triggers/overlays without importing RAC separately
export { DialogTrigger, MenuTrigger } from 'react-aria-components';
export { Prose } from './components/Prose.js';
export type { ProseProps } from './components/Prose.js';
export { Card } from './components/Card.js';
export type { CardProps } from './components/Card.js';
export type { StyleWithVars } from './styles/style-props.js';
export { TagChip, TagChipGroup } from './components/TagChip.js';
export type { TagChipGroupProps, TagChipProps } from './components/TagChip.js';
export { Breadcrumb, Breadcrumbs } from './components/Breadcrumbs.js';
export type { BreadcrumbProps, BreadcrumbsProps } from './components/Breadcrumbs.js';
export { Footer } from './components/Footer.js';
export type { FooterLinkItem, FooterProps } from './components/Footer.js';
export { LoadMore, Pagination } from './components/Pagination.js';
export type { LoadMoreProps, PaginationProps } from './components/Pagination.js';
export { TableOfContents } from './components/TableOfContents.js';
export type { TableOfContentsItem, TableOfContentsProps } from './components/TableOfContents.js';
export { SearchCombobox, SearchComboboxItem } from './components/SearchCombobox.js';
export type { SearchComboboxItemProps, SearchComboboxProps } from './components/SearchCombobox.js';
export { DiffView } from './components/DiffView.js';
export type { DiffViewProps } from './components/DiffView.js';
export { CardLink } from './components/Card.js';
export type { CardLinkProps } from './components/Card.js';
