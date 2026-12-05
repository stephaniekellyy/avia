import type { Config } from 'tailwindcss';

/**
 * Avia design tokens.
 *
 * Blue + white palette, WCAG 2.2 AA. Every foreground/background pairing used
 * in the UI is asserted in src/lib/contrast.test.ts, so changing a hex value
 * here will fail the test suite if it drops below the required ratio.
 *
 * A blue/white system still needs non-blue alert colours: SOS must never be
 * blue, so `danger`, `warning` and `success` are deliberately outside the
 * blue ramp.
 */
const config: Config = {
  content: ['./src/**/*.{ts,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        blue: {
          50: 'var(--avia-blue-50)',
          500: 'var(--avia-blue-500)',
          700: 'var(--avia-blue-700)',
          900: 'var(--avia-blue-900)',
        },
        danger: 'var(--avia-danger)',
        warning: 'var(--avia-warning)',
        success: 'var(--avia-success)',
        surface: 'var(--avia-surface)',
        border: 'var(--avia-border)',
      },
      spacing: {
        // Minimum accessible touch targets (WCAG 2.2 Target Size).
        target: '2.75rem', // 44px - default minimum
        'target-lg': '3rem', // 48px - help / SOS class actions
      },
      minWidth: {
        target: '2.75rem',
        'target-lg': '3rem',
      },
      minHeight: {
        target: '2.75rem',
        'target-lg': '3rem',
      },
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      borderRadius: {
        card: '0.75rem',
      },
    },
  },
  plugins: [],
};

export default config;
