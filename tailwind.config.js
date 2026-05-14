/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 35px rgba(45, 212, 191, 0.18)',
      },
      colors: {
        ink: '#071015',
        panel: 'rgba(12, 23, 30, 0.72)',
      },
    },
  },
  plugins: [],
};
