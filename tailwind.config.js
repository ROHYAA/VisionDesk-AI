/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        spatial: {
          900: '#0B0F19',
          800: '#111827',
          glass: 'rgba(255, 255, 255, 0.03)',
        },
        accent: {
          cyan: '#06b6d4',
          purple: '#8b5cf6'
        }
      },
      backdropBlur: {
        'spatial': '24px',
      }
    },
  },
  plugins: [],
}