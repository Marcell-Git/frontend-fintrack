// Ikon garis dari desain "Hijau". `tone` = isian halus untuk ikon aktif di menu bawah.
function Svg({ size = 20, strokeWidth = 1.8, children, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export const HomeIcon = ({ tone = "none", ...p }) => (
  <Svg {...p}>
    <path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" fill={tone} />
    <path d="M9.5 20v-6h5v6" />
  </Svg>
);
export const ChartIcon = ({ tone = "none", ...p }) => (
  <Svg {...p}>
    <rect x="4" y="12" width="4" height="8" rx="1" fill={tone} />
    <rect x="10" y="5" width="4" height="15" rx="1" fill={tone} />
    <rect x="16" y="9" width="4" height="11" rx="1" fill={tone} />
  </Svg>
);
export const TagIcon = ({ tone = "none", ...p }) => (
  <Svg {...p}>
    <path d="M4 5v6l9 9 7-7-9-9H5a1 1 0 0 0-1 1z" fill={tone} />
    <circle cx="8.5" cy="8.5" r="1" />
  </Svg>
);
export const UserIcon = ({ tone = "none", ...p }) => (
  <Svg {...p}>
    <circle cx="12" cy="8" r="4" fill={tone} />
    <path d="M4 20c1-4 4-5.5 8-5.5s7 1.5 8 5.5z" fill={tone} />
  </Svg>
);
export const PlusIcon = (p) => <Svg strokeWidth={2.4} {...p}><path d="M12 5v14M5 12h14" /></Svg>;
export const CloseIcon = (p) => <Svg {...p}><path d="M6 6l12 12M18 6L6 18" /></Svg>;
export const ChevronRightIcon = (p) => <Svg size={16} {...p}><path d="M9 5l7 7-7 7" /></Svg>;
export const ChevronDownIcon = (p) => <Svg size={18} {...p}><path d="M6 9l6 6 6-6" /></Svg>;
export const TrashIcon = (p) => <Svg size={21} {...p}><path d="M4 7h16M9 7V4.5h6V7M6.5 7l.8 12.5h9.4l.8-12.5M10 11v5M14 11v5" /></Svg>;
export const BackspaceIcon = (p) => <Svg size={26} {...p}><path d="M9 6h11v12H9l-6-6z" /><path d="M12.5 10l4 4M16.5 10l-4 4" /></Svg>;
export const CalendarIcon = (p) => <Svg size={17} {...p}><rect x="4" y="5" width="16" height="15" rx="3" /><path d="M4 10h16M8 3v4M16 3v4" /></Svg>;
export const TrendDownIcon = (p) => <Svg size={26} {...p}><path d="M4 7l6 6 4-4 6 7" /><path d="M20 10.5V16h-5.5" /></Svg>;
export const BarsIcon = (p) => <Svg size={24} {...p}><path d="M6 19v-5M12 19v-9M18 19V5" /></Svg>;
export const EyeIcon = ({ off, ...p }) => (
  <Svg size={19} {...p}>
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
    <circle cx="12" cy="12" r="3" />
    {off && <path d="M4 4l16 16" />}
  </Svg>
);

export const GoogleIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="flex-none">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);
