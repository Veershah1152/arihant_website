/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF7F2',
        cream: '#F3EDE3',
        sand: '#E5DDD0',
        emeraldDark: '#162620',
        emeraldDeep: '#0F1B16',
        emeraldSoft: '#223A30',
        gold: '#B89352',
        goldLight: '#D4B57E',
        goldDark: '#967238',
        ink: '#1F1B17',
        muted: '#645B51',
        roseAccent: '#9E5A52',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 35px -12px rgba(22, 38, 32, 0.08)',
        elevated: '0 20px 55px -18px rgba(22, 38, 32, 0.16)',
        gold: '0 8px 25px -8px rgba(184, 147, 82, 0.45)',
      },
      borderRadius: {
        card: '14px',
      },
    },
  },
  plugins: [],
};
