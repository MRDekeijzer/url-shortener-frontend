import defaultTheme from 'tailwindcss/defaultTheme'
import forms from '@tailwindcss/forms'

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          charcoal: '#2A2E31',
          glow: '#F9F8A8',
          amber: '#CFB77A',
          clay: '#9F6052',
          slate: '#403F39',
        },
      },
      fontFamily: {
        sans: ['"Inter"', ...defaultTheme.fontFamily.sans],
      },
      boxShadow: {
        focus: '0 0 0 3px rgba(207, 183, 122, 0.45)',
      },
    },
  },
  plugins: [forms({ strategy: 'class' })],
}
