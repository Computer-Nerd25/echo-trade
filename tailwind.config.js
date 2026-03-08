/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: { zinc: { 950: '#09090b' } },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'], mono: ['JetBrains Mono', 'ui-monospace', 'monospace'] },
      spacing: {
        'sidebar': 'min(256px, 22vw)',
        'panel': 'min(256px, 20vw)',
        'right': 'min(320px, 28vw)',
      },
      minWidth: { 0: '0' },
      maxWidth: { 'full': '100%', 'screen': '100vw' },
    },
  },
  plugins: [],
}
