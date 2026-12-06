/**
 * Single source of truth for the Avia palette, taken from the approved UI
 * preview (index.html). Consumed by tailwind.config.ts
 * page, and contrast.test.ts, which asserts WCAG 2.2 AA ratios.
 */
export const palette = {
  'blue-950': '#0B1F4B',
  'blue-900': '#12306B',
  'blue-800': '#1E3A8A',
  'blue-700': '#1D4ED8',
  'blue-600': '#2563EB',
  'blue-500': '#3B82F6',
  'blue-200': '#BFDBFE',
  'blue-100': '#DBEAFE',
  'blue-50': '#EFF6FF',
  white: '#FFFFFF',
  page: '#F4F7FC',
  ink: '#0F172A',
  muted: '#475569',
  /** Borders on inputs and switches, which must meet 3:1 non-text contrast. */
  border: '#64748B',
  side: '#7C93C9',
  danger: '#DC2626',
  'danger-700': '#B91C1C',
  success: '#15803D',
  warning: '#B45309',
  amber: '#F59E0B',
} as const;

export type PaletteToken = keyof typeof palette;

export type ContrastRequirement = 'normalText' | 'largeText' | 'uiComponent';

export const requiredRatio: Record<ContrastRequirement, number> = {
  normalText: 4.5,
  largeText: 3,
  uiComponent: 3,
};

export interface TokenPair {
  readonly name: string;
  readonly foreground: PaletteToken;
  readonly background: PaletteToken;
  readonly requirement: ContrastRequirement;
}

export const tokenPairs: readonly TokenPair[] = [
  { name: 'Body text on page background', foreground: 'ink', background: 'page', requirement: 'normalText' },
  { name: 'Body text on card', foreground: 'ink', background: 'white', requirement: 'normalText' },
  { name: 'Secondary text on card', foreground: 'muted', background: 'white', requirement: 'normalText' },
  { name: 'Secondary text on page', foreground: 'muted', background: 'page', requirement: 'normalText' },
  { name: 'Secondary text on tile', foreground: 'muted', background: 'blue-50', requirement: 'normalText' },
  { name: 'Primary button label', foreground: 'white', background: 'blue-700', requirement: 'normalText' },
  { name: 'Help button label', foreground: 'white', background: 'blue-600', requirement: 'normalText' },
  { name: 'Tile label', foreground: 'blue-800', background: 'blue-50', requirement: 'normalText' },
  { name: 'Selected chip label', foreground: 'blue-800', background: 'blue-100', requirement: 'normalText' },
  { name: 'SOS button label', foreground: 'white', background: 'danger', requirement: 'normalText' },
  { name: 'SOS screen text', foreground: 'white', background: 'danger-700', requirement: 'normalText' },
  { name: 'Completed label', foreground: 'white', background: 'success', requirement: 'normalText' },
  { name: 'Warning label', foreground: 'white', background: 'warning', requirement: 'normalText' },
  { name: 'Sidebar link', foreground: 'blue-200', background: 'blue-950', requirement: 'normalText' },
  { name: 'Sidebar group heading', foreground: 'side', background: 'blue-950', requirement: 'normalText' },
  { name: 'Guard app secondary text', foreground: 'blue-200', background: 'blue-900', requirement: 'normalText' },
  // Amber measures about 2.15:1 on white, so it is only used as the focus ring
  // on dark surfaces. Light surfaces get a blue-700 ring instead.
  { name: 'Focus ring on light surfaces', foreground: 'blue-700', background: 'white', requirement: 'uiComponent' },
  { name: 'Focus ring on dark surfaces', foreground: 'amber', background: 'blue-950', requirement: 'uiComponent' },
  { name: 'Control border on card', foreground: 'border', background: 'white', requirement: 'uiComponent' },
  { name: 'Control border on tile', foreground: 'border', background: 'blue-50', requirement: 'uiComponent' },
];
