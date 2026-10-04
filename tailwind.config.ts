import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './data/**/*.{ts,tsx}',
  ],
  theme: {
    screens: {
      xs: '375px',
      md: '768px',
      lg: '1280px',
      xl: '1440px',
    },
    extend: {
      colors: {
        ink: '#111111',
        paper: '#FFFFFF',
        mist: '#F1F1F1',
        line: '#D9D9D9',
        muted: '#6B6B6B',
      },
      fontFamily: {
        display: ['var(--font-anton)', 'Impact', 'Haettenschweiler', 'sans-serif'],
        condensed: ['var(--font-bebas)', 'var(--font-anton)', 'sans-serif'],
        sans: ['var(--font-inter)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display': ['clamp(72px, 12vw, 190px)', { lineHeight: '0.9', letterSpacing: '-0.01em' }],
        'section': ['clamp(40px, 6.2vw, 96px)', { lineHeight: '0.9', letterSpacing: '-0.005em' }],
        'sub': ['clamp(28px, 3.4vw, 48px)', { lineHeight: '0.92', letterSpacing: '-0.005em' }],
        'cardhead': ['clamp(22px, 2.2vw, 34px)', { lineHeight: '0.95' }],
      },
      borderRadius: {
        btn: '4px',
        tab: '6px',
        card: '20px',
        cardlg: '24px',
      },
      maxWidth: {
        shell: '1280px',
      },
      spacing: {
        gutter: '20px',
      },
      transitionTimingFunction: {
        snap: 'cubic-bezier(0.2, 0, 0, 1)',
      },
      keyframes: {
        marquee: {
          from: { transform: 'translate3d(0,0,0)' },
          to: { transform: 'translate3d(-50%,0,0)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        marquee: 'marquee 26s linear infinite',
        'marquee-fast': 'marquee 16s linear infinite',
        shimmer: 'shimmer 1.6s infinite',
      },
    },
  },
  plugins: [],
};

export default config;