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
        // Dartboard palette
        board: { 400: '#22c55e', 500: '#16a34a', 600: '#0f7a3d', 700: '#0b5a2e', 900: '#062b17' },
        oche: { 400: '#f05252', 500: '#d4202b', 600: '#b3121b', 700: '#8a0e15', 900: '#3d070a' },
        gold: { 300: '#f7d774', 400: '#eec643', 500: '#d4a017', 600: '#a87d0e' },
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
