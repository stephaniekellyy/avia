/**
 * Single source of truth for the Avia palette.
 *
 * These literals are consumed by:
 *  - globals.css (as CSS custom properties, kept in sync by hand)
 *  - the /design-system showcase page
 *  - contrast.test.ts, which asserts WCAG 2.2 AA ratios
 */
export const palette = {
  'blue-900': '#062B5B',
  'blue-700': '#0B4FA8',
  'blue-500': '#1A73E8',
  'blue-50': '#EEF4FF',
  white: '#FFFFFF',
  danger: '#B3261E',
  warning: '#8A5300',
  success: '#1B5E20',
  /** Borders on inputs and controls, which must meet 3:1 non-text contrast. */
  border: '#5A7CA8',
} as const;

export type PaletteToken = keyof typeof palette;

/**
 * Every foreground/background pair the UI actually renders, with the WCAG
 * level it must satisfy.
 *
 * - `normalText` requires >= 4.5:1 (WCAG 1.4.3)
 * - `largeText` requires >= 3:1 (>= 24px, or >= 18.66px bold)
 * - `uiComponent` requires >= 3:1 (WCAG 1.4.11 non-text contrast)
 */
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
  { name: 'Body text on page background', foreground: 'blue-900', background: 'white', requirement: 'normalText' },
  { name: 'Body text on card surface', foreground: 'blue-900', background: 'blue-50', requirement: 'normalText' },
  { name: 'Primary button label', foreground: 'white', background: 'blue-700', requirement: 'normalText' },
  { name: 'SOS button label', foreground: 'white', background: 'danger', requirement: 'normalText' },
  { name: 'Degraded status label', foreground: 'white', background: 'warning', requirement: 'normalText' },
  { name: 'Completed status label', foreground: 'white', background: 'success', requirement: 'normalText' },
  { name: 'Danger text on page background', foreground: 'danger', background: 'white', requirement: 'normalText' },
  { name: 'Warning text on page background', foreground: 'warning', background: 'white', requirement: 'normalText' },
  { name: 'Success text on page background', foreground: 'success', background: 'white', requirement: 'normalText' },
  // blue-500 is reserved for icons, focus rings and large text. It is checked
  // at the 3:1 UI-component threshold, not the 4.5:1 body-text threshold.
  { name: 'Focus ring / icon on page background', foreground: 'blue-500', background: 'white', requirement: 'uiComponent' },
  { name: 'Focus ring / icon on card surface', foreground: 'blue-500', background: 'blue-50', requirement: 'uiComponent' },
  // Control borders must meet WCAG 1.4.11. Note that the blue-50 card surface
  // is deliberately NOT asserted against white: at ~1.1:1 it cannot carry
  // meaning on its own, so cards always also have a border or a heading.
  { name: 'Control border on page background', foreground: 'border', background: 'white', requirement: 'uiComponent' },
  { name: 'Control border on card surface', foreground: 'border', background: 'blue-50', requirement: 'uiComponent' },
];
