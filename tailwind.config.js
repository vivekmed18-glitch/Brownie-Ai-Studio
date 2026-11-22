/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        deepblue: {
          DEFAULT: '#07518A',
          bg: '#07518A',
          card: '#053A63',
          surface: '#064271',
          elevated: '#042D4E',
          hover: '#095F9E',
          border: 'rgba(255, 240, 213, 0.15)',
        },
        creme: {
          DEFAULT: '#FFF0D5',
          heading: '#FFF0D5',
          light: '#FFF8EB',
          muted: '#E6D4B5',
        },
        electric: {
          DEFAULT: '#F5E500',
          yellow: '#F5E500',
          glow: 'rgba(245, 229, 0, 0.45)',
          hover: '#FFE600',
        },
        brownie: {
          50: '#FFF8EB',
          100: '#FFF0D5',
          200: '#FDF099',
          300: '#FBE84D',
          400: '#F8E61A',
          500: '#F5E500', // Electric Yellow
          600: '#D9CA00',
          700: '#B8AB00',
          800: '#8A8000',
          900: '#5C5500',
          950: '#332F00',
        },
        studio: {
          bg: '#07518A', // Deep Blue
          card: '#053A63',
          elevated: '#042D4E',
          border: 'rgba(255, 240, 213, 0.15)',
          hover: '#095F9E',
          ink: '#FFF0D5', // Warm Crème
          muted: '#B0CDE5'
        }
      }
    },
  },
  plugins: [],
}
