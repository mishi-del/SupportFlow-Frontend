/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Deep Forest Green Spectrum (Base / Brand)
        forest: {
          50: '#f2fbf6',
          100: '#dcf6e9',
          200: '#bcecd4',
          300: '#8fddb6',
          400: '#5cc593',
          500: '#36a974',
          600: '#26885b',
          700: '#1f6c49',
          800: '#1a4f38',
          900: '#123023',
          950: '#091c14',
        },
        // Electric Lime / Neon Accent Spectrum (from screenshot "Book a demo" theme)
        lime: {
          50: '#f7fee7',
          100: '#ecfccb',
          200: '#d9f99d',
          300: '#bef264',
          400: '#7ce500',
          500: '#6fe800',
          600: '#55b800',
          700: '#408b00',
          800: '#346d06',
          900: '#2c5b0a',
          950: '#143301',
        },
        primary: {
          50: '#f2fbf6',
          100: '#dcf6e9',
          200: '#bcecd4',
          300: '#8fddb6',
          400: '#5cc593',
          500: '#36a974',
          600: '#26885b',
          700: '#1f6c49',
          800: '#1a4f38',
          900: '#123023',
          950: '#091c14',
        },
      },
    },
  },
  plugins: [],
}
