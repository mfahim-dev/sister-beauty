/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        rosegold: {
          50: '#fff7f5',
          100: '#fdeeea',
          200: '#f8d7d0',
          300: '#efb8ab',
          400: '#e08f7f',
          500: '#cb6f5d',
          600: '#b35142',
          700: '#923f33',
          800: '#75332b',
          900: '#612b26',
        },
        ink: '#2B2320',
        wine: '#7A3B41',
        gold: '#B08D57',
        warmgrey: '#8B7E78',
      },
      fontFamily: {
        display: ['Fraunces', 'serif'],
        body: ['Manrope', 'sans-serif'],
      },
      screens: {
        'xs': '475px',
        '3xl': '1728px',
        '4xl': '1920px',
      },
    },
  },
  plugins: [],
};