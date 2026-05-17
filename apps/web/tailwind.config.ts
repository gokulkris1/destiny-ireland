import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#009E60',
          2: '#007A4A',
          3: '#33B57A',
          light: '#E8F5EE',
          light2: '#C5E8D8',
        },
        gold: {
          DEFAULT: '#E8960A',
          dark: '#B57208',
          light: '#FDF3DC',
        },
        dark: '#1C2B1C',
        'text-secondary': '#4A6741',
        'text-light': '#8AAE8A',
        border: '#D5E8D8',
        bg: '#F5FAF7',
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
