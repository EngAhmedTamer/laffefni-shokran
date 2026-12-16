/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        sea: { DEFAULT: '#123B50', 900: '#0B2633', 700: '#1B4D66', 500: '#2F6F8F', 100: '#DCE8EE' },
        sand: { DEFAULT: '#E8D5B5', 300: '#F1E4CC', 600: '#C9AE84', 800: '#8A6F47' },
        sunset: { DEFAULT: '#E88A55', 600: '#D06C35', 100: '#FBE7DA' },
        paper: '#F8F6F0',
        ink: { DEFAULT: '#252A2C', 600: '#4B5356', 400: '#7C8487' },
      },
      fontFamily: {
        ar: ['"IBM Plex Sans Arabic"', 'Manrope', 'system-ui', 'sans-serif'],
        en: ['Manrope', '"IBM Plex Sans Arabic"', 'system-ui', 'sans-serif'],
      },
      maxWidth: { site: '1320px' },
      letterSpacing: { tightish: '-0.015em' },
    },
  },
  plugins: [],
};
