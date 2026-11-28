/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'ivory': '#FAF7F1',
        'cream': '#F1EBE1',
        'sage': '#8A967A',
        'rose': '#C58F91',
        'cocoa': '#403630',
        'warmgrey': '#8B837B',
        'softwhite': '#FFFEFC',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'serif'],
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
