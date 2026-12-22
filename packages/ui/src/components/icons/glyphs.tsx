/* oxlint-disable react/only-export-components -- factory-built icon wrappers never hot-reload individually */
/* Stroke glyphs used by the auth/account surfaces — lucide-react icons wrapped with the
   design's defaults (1.8 stroke, sized via className). Brand marks live in brands.tsx
   because lucide ships no brand icons. */
import {
	AppWindow,
	ArrowRight,
	ArrowUpRight,
	Ban,
	Bell,
	Calendar,
	Camera,
	Check,
	ChevronDown,
	ChevronLeft,
	ChevronRight,
	ChevronUp,
	Clock,
	Code,
	Copy,
	Database,
	Download,
	FileText,
	Flag,
	FlaskConical,
	Globe,
	IdCard,
	Info,
	KeyRound,
	LifeBuoy,
	Lock,
	LogOut,
	Mail,
	MessagesSquare,
	Monitor,
	Palette,
	Pencil,
	Plus,
	RectangleEllipsis,
	RefreshCw,
	Search,
	Shield,
	ShieldCheck,
	Smartphone,
	Sun,
	Trash2,
	TriangleAlert,
	Undo2,
	User,
	X,
} from 'lucide-react';
import type { ComponentType } from 'react';

type GlyphProps = { readonly className?: string };

// Each export below is a call to this factory. The annotation tells bundlers an unused one can go,
// so importing one glyph does not keep all of them.
/* @__NO_SIDE_EFFECTS__ */
function glyph(Icon: ComponentType<{ 'aria-hidden'?: boolean; className?: string; strokeWidth?: number }>) {
	return function Glyph({ className }: GlyphProps) {
		return <Icon aria-hidden className={className ?? 'size-4'} strokeWidth={1.8} />;
	};
}

export const AlertTriangleIcon = glyph(TriangleAlert);
export const AppWindowIcon = glyph(AppWindow);
export const ArrowRightIcon = glyph(ArrowRight);
export const ArrowUpRightIcon = glyph(ArrowUpRight);
export const BanIcon = glyph(Ban);
export const BellRingIcon = glyph(Bell);
export const CalendarIcon = glyph(Calendar);
export const CameraIcon = glyph(Camera);
export const CheckIcon = glyph(Check);
export const ChevronDownIcon = glyph(ChevronDown);
export const ChevronLeftIcon = glyph(ChevronLeft);
export const ChevronRightIcon = glyph(ChevronRight);
export const ChevronUpIcon = glyph(ChevronUp);
export const ClockIcon = glyph(Clock);
export const CloseIcon = glyph(X);
export const CodeIcon = glyph(Code);
export const CopyIcon = glyph(Copy);
export const DatabaseIcon = glyph(Database);
export const DownloadIcon = glyph(Download);
export const FileTextIcon = glyph(FileText);
export const FlagIcon = glyph(Flag);
export const FlaskIcon = glyph(FlaskConical);
export const GlobeIcon = glyph(Globe);
export const IdCardIcon = glyph(IdCard);
export const InfoIcon = glyph(Info);
export const LifeBuoyIcon = glyph(LifeBuoy);
export const LockIcon = glyph(Lock);
export const MailIcon = glyph(Mail);
export const MessagesIcon = glyph(MessagesSquare);
export const MonitorIcon = glyph(Monitor);
export const PasskeyIcon = glyph(KeyRound);
export const PencilIcon = glyph(Pencil);
export const PlusIcon = glyph(Plus);
export const RefreshIcon = glyph(RefreshCw);
export const SearchIcon = glyph(Search);
export const SecurityKeyIcon = glyph(RectangleEllipsis);
export const ShieldCheckIcon = glyph(ShieldCheck);
export const ShieldIcon = glyph(Shield);
export const SignOutIcon = glyph(LogOut);
export const SmartphoneIcon = glyph(Smartphone);
export const SunIcon = glyph(Sun);
export const SwatchesIcon = glyph(Palette);
export const TrashIcon = glyph(Trash2);
export const UndoIcon = glyph(Undo2);
export const UserIcon = glyph(User);
