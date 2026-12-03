/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f2fafe',
          100: '#cfecf7', // Light Blue
          200: '#a0d9ef', // Soft Blue
          300: '#62c1e5', // Sky Blue
          400: '#38b2df',
          500: '#20a7db', // Primary Blue
          600: '#1c96c5', // Deep Blue
          700: '#167da5',
          800: '#156585',
          900: '#16546e',
          950: '#0d3648',
        },
        indigo: {
          50: '#f2fafe',
          100: '#cfecf7', // Light Blue
          200: '#a0d9ef', // Soft Blue
          300: '#62c1e5', // Sky Blue
          400: '#38b2df',
          500: '#20a7db', // Primary Blue
          600: '#20a7db', // Primary Blue
          700: '#1c96c5', // Deep Blue
          800: '#167da5',
          900: '#16546e',
          950: '#0d3648',
        },
        hiresphere: {
          light: '#cfecf7',
          soft: '#a0d9ef',
          sky: '#62c1e5',
          primary: '#20a7db',
          deep: '#1c96c5',
        },
      },
    },
  },
  plugins: [],
}
