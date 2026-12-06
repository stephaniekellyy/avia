import type { Config } from 'tailwindcss';

/**
 * Avia design tokens, matching src/lib/tokens.ts. Contrast for every pairing
 * the UI uses is asserted in src/lib/contrast.test.ts.
 */
const config: Config = {
  content: ['./src/**/*.{ts,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        blue: {
          50: '#EFF6FF',
          100: '#DBEAFE',
          200: '#BFDBFE',
          300: '#93C5FD',
          500: '#3B82F6',
          600: '#2563EB',
          700: '#1D4ED8',
          800: '#1E3A8A',
          900: '#12306B',
          950: '#0B1F4B',
        },
        ink: '#0F172A',
        muted: '#475569',
        line: '#E2E8F0',
        border: '#64748B',
        page: '#F4F7FC',
        side: '#7C93C9',
        amber: '#F59E0B',
        danger: { DEFAULT: '#DC2626', 700: '#B91C1C', 50: '#FEF2F2' },
        success: { DEFAULT: '#15803D', 50: '#F0FDF4' },
        warning: { DEFAULT: '#B45309', 50: '#FFFBEB' },
      },
      minWidth: { target: '2.75rem', 'target-lg': '3rem' },
      minHeight: { target: '2.75rem', 'target-lg': '3rem' },
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'Roboto', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: { card: '1rem' },
    },
  },
  plugins: [],
};

export default config;
