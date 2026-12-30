/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#0E0C1A',
        plum: '#18142B',
        plumLight: '#221C3D',
        lilac: '#A78BFA',
        lilacBright: '#C084FC',
        lavenderBg: '#F8F7FC'
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif']
      }
    }
  },
  plugins: []
};
