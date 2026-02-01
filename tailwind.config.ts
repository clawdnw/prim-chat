import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif']
      },
      colors: {
        accent: {
          DEFAULT: '#0A84FF',
          dark: '#409CFF'
        },
        surface: {
          light: '#F7F7F8',
          dark: '#1C1C1E'
        },
        panel: {
          light: '#FFFFFF',
          dark: '#2C2C2E'
        },
        border: {
          light: '#E5E5EA',
          dark: '#3A3A3C'
        }
      },
      boxShadow: {
        card: '0 12px 30px rgba(0,0,0,0.08)',
        panel: '0 8px 20px rgba(0,0,0,0.06)'
      },
      transitionTimingFunction: {
        spring: 'cubic-bezier(0.2, 0.7, 0.2, 1)'
      }
    }
  },
  plugins: []
};

export default config;
