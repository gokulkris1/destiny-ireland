import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1B5E20',
          2: '#2E7D32',
          3: '#43A047',
          light: '#E8F5E9',
          light2: '#C8E6C9',
        },
        gold: {
          DEFAULT: '#F9A825',
          dark: '#F57F17',
          light: '#FFF8E1',
        },
        dark: '#1A1A2E',
        'text-secondary': '#546E7A',
        'text-light': '#90A4AE',
        border: '#E0E0E0',
        bg: '#F0F4F8',
        surface: '#FFFFFF',
        error: {
          DEFAULT: '#C62828',
          light: '#FFEBEE',
        },
        info: {
          DEFAULT: '#1565C0',
          light: '#E3F2FD',
        },
      },
      fontFamily: {
        heading: ['Raleway', 'sans-serif'],
        body: ['Nunito', 'sans-serif'],
        sans: ['Nunito', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '16px',
        '3xl': '20px',
        card: '16px',
        modal: '24px',
      },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06)',
        modal: '0 20px 40px rgba(0,0,0,0.15)',
      },
    },
  },
  plugins: [],
} satisfies Config;
