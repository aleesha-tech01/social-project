/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        paper: { DEFAULT: '#F7F4EE', dark: '#13161F' },
        surface: { DEFAULT: '#FFFFFF', dark: '#1B1F2B' },
        ink: { DEFAULT: '#1E2333', soft: '#565B6E', dark: '#EDEBE3' },
        brand: {
          50: '#EEF1F6', 100: '#DCE2EC', 300: '#8C9DBD',
          500: '#3C5372', 600: '#2F4159', 700: '#232F41', 900: '#161D29',
        },
        gold: { DEFAULT: '#E8A33D', soft: '#FBEBD1' },
        sage: { DEFAULT: '#5B8C5A', soft: '#E4EEE1' },
        coral: { DEFAULT: '#D9634B', soft: '#F7E3DE' },
        slate2: { DEFAULT: '#8B8D98', soft: '#EAEAEC' },
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(30,35,51,0.04), 0 6px 20px -8px rgba(30,35,51,0.12)',
        pop: '0 8px 30px -6px rgba(30,35,51,0.25)',
      },
      borderRadius: { xl2: '1.25rem' },
    },
  },
  plugins: [],
}
