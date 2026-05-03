/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        dark: {
          900: '#0a0e1a',
          800: '#0f1629',
          700: '#1a2340',
          600: '#1e2d4a',
          500: '#243358',
        },
        accent: {
          blue: '#3b82f6',
          cyan: '#06b6d4',
          purple: '#8b5cf6',
          red: '#ef4444',
          green: '#10b981',
          yellow: '#f59e0b',
        }
      },
    },
  },
  plugins: [],
}