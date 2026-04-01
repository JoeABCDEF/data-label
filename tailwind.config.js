/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        space: {
          dark: '#0a0a1a',
          blue: '#0d1b2a',
          accent: '#1b98e0',
          glass: 'rgba(13, 27, 42, 0.7)',
        }
      },
      backdropBlur: {
        'glass': '12px',
      }
    },
  },
  plugins: [],
}
