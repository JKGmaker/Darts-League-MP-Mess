import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        charcoal: {
          800: '#2a2a2a',
          900: '#1a1a1a',
          950: '#0f0f0f',
        },
        // MP Mess Darts design tokens (developer-spec.md §2)
        ink: { DEFAULT: '#11151B', panel: '#1C232D', raised: '#252E3A', line: '#303A46' },
        orange: { 400: '#F58A2C', 500: '#E0701A' },
        pitch: { 400: '#2DBE6C', 600: '#169B62' },
        snow: '#F5F7FA',
        muted: '#A7B0BC',
        loss: '#D85B5B',
      },
      fontFamily: {
        display: ['var(--font-display)', 'sans-serif'],
        body: ['var(--font-body)', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
