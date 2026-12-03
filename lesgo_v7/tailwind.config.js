/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#0a2a66',
        brand: { DEFAULT: '#1f5fe0', 600: '#174cc0' },
        sky: '#eaf2ff',
        mist: '#f5f9ff',
        line: '#d3e2fb',
        ink: '#12233f',
        muted: '#5a6b86',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
