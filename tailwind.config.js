/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'space-blue': '#0a1628',
        'space-light': '#1a2d4a',
        'accent-cyan': '#4dd0e1',
        'accent-blue': '#2196f3',
        'accent-purple': '#9c27b0',
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}
