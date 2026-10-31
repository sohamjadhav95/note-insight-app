/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
      },
      colors: {
        ink: '#0b0b0d',
        canvas: '#f2f2f4',
        brand: {
          50: '#eef1fb',
          100: '#e0e6f8',
          200: '#c4cef1',
          300: '#a0b0e8',
          400: '#7b91de',
          500: '#5b78d6',
          600: '#4a63c2',
          700: '#3b4f9d',
        },
        mint: {
          50: '#e9f5ee',
          100: '#d5ecdd',
          200: '#b4dcc2',
          600: '#3a8d5c',
          700: '#2d7449',
        },
        peach: {
          50: '#fdf1e8',
          100: '#fae3d1',
          200: '#f4cdb0',
          600: '#c0763a',
          700: '#a05f2b',
        },
        lilac: {
          50: '#f1ebfa',
          100: '#e5daf5',
          600: '#7a56b8',
        },
      },
      borderRadius: {
        '4xl': '2rem',
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 15, 20, 0.04), 0 1px 1px rgba(15, 15, 20, 0.02)',
        pop: '0 20px 50px -12px rgba(10, 10, 15, 0.35)',
      },
    },
  },
  plugins: [],
}
