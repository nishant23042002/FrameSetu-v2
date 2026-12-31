import type { SVGProps } from "react";

/** Console-only line icons, drawn to match features/header/icons: 1.6 stroke, round caps, decorative. */
function Icon({ children, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.6}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...props}>
      {children}
    </svg>
  );
}

type P = SVGProps<SVGSVGElement>;

export const InboxIcon = (p: P) => (
  <Icon {...p}><path d="M4 13.5l2.4-8a1 1 0 0 1 1-.7h9.2a1 1 0 0 1 1 .7l2.4 8V18a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18z" /><path d="M4 13.5h4.5a3.5 3.5 0 0 0 7 0H20" /></Icon>
);
export const FlagIcon = (p: P) => (
  <Icon {...p}><path d="M5.5 21V4M5.5 4.8c4-2.2 7 2.2 12.5.2v8.5c-5.500 2-8.500-2.400-12.500-.200" /></Icon>
);
export const EyeIcon = (p: P) => (
  <Icon {...p}><path d="M2.5 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z" /><circle cx="12" cy="12" r="2.800" /></Icon>
);
export const LifebuoyIcon = (p: P) => (
  <Icon {...p}><circle cx="12" cy="12" r="8.500" /><circle cx="12" cy="12" r="3.500" /><path d="M6 6l3.500 3.500M14.500 14.500L18 18M18 6l-3.500 3.500M9.500 14.500L6 18" /></Icon>
);
export const WalletIcon = (p: P) => (
  <Icon {...p}><path d="M4 7.500A2 2 0 0 1 6 5.500h11.500v3" /><path d="M4 7.500V17a2 2 0 0 0 2 2h13a1 1 0 0 0 1-1v-8.500a1 1 0 0 0-1-1H6a2 2 0 0 1-2-1z" /><path d="M16 13.800h.01" /></Icon>
);
export const UsersIcon = (p: P) => (
  <Icon {...p}><circle cx="9" cy="8.500" r="3.500" /><path d="M2.500 20v-.500a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v.500M15.500 5.200a3.500 3.500 0 0 1 0 6.600M17.500 14.700a5 5 0 0 1 4 4.800v.500" /></Icon>
);
export const ChartIcon = (p: P) => (
  <Icon {...p}><path d="M4 4v16h16M8.500 16v-4M12.500 16V8M16.500 16v-6" /></Icon>
);
export const MoreIcon = (p: P) => (
  <Icon {...p}><path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth={2.800} /></Icon>
);
export const RefreshIcon = (p: P) => (
  <Icon {...p}><path d="M19.500 12a7.500 7.500 0 1 1-2.200-5.300M19.500 4v4h-4" /></Icon>
);
export const LogOutIcon = (p: P) => (
  <Icon {...p}><path d="M10 4.500H6a1.500 1.500 0 0 0-1.500 1.500v12A1.500 1.500 0 0 0 6 19.500h4M15.500 8l4 4-4 4M19.500 12H10" /></Icon>
);
export const PlusIcon = (p: P) => (
  <Icon {...p}><path d="M12 5v14M5 12h14" /></Icon>
);
export const LockIcon = (p: P) => (
  <Icon {...p}><rect x="5" y="10.500" width="14" height="9.500" rx="2" /><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500" /></Icon>
);
export const ClockIcon = (p: P) => (
  <Icon {...p}><circle cx="12" cy="12" r="8.500" /><path d="M12 7.500V12l3 2" /></Icon>
);
export const NoteIcon = (p: P) => (
  <Icon {...p}><path d="M6 3.500h8.500L19 8v12.500H6zM14 3.500V8.500h5M9 13h7M9 16.500h5" /></Icon>
);
