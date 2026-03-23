/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#f97316', dark: '#ea6400' },
        surface: { DEFAULT: '#13151e', deep: '#0c0e14', raised: '#1a1d2e' },
        border: { DEFAULT: '#1e2130', strong: '#2d3045' },
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        display: ['Barlow Condensed', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
