/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}', './context/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        sand: {
          50: '#FBF7F1',
          100: '#F4EBDD',
          200: '#E8D5B7',
          300: '#D4B896',
          400: '#C4A06E',
        },
        terracotta: {
          400: '#C4784A',
          500: '#B85C38',
          600: '#9A4A2C',
        },
        gold: {
          400: '#D4B36A',
          500: '#C4A35A',
          600: '#A6863F',
        },
        ink: {
          700: '#3A2A20',
          800: '#241810',
          900: '#140E0A',
          950: '#0C0907',
        },
        cream: '#F7F1E8',
      },
      fontFamily: {
        display: ['var(--font-display)', 'serif'],
        sans: ['var(--font-sans)', 'sans-serif'],
      },
      boxShadow: {
        luxe: '0 24px 60px rgba(20, 14, 10, 0.18)',
      },
      backgroundImage: {
        grain: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.08'/%3E%3C/svg%3E\")",
      },
    },
  },
  plugins: [],
};
