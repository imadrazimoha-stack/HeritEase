/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#123D2B',
          dark: '#0D2E20',
          light: '#1B523B',
        },
        cream: {
          DEFAULT: '#F8F1E3',
          light: '#FFFDF8',
          dark: '#EDE3CF',
        },
        gold: {
          DEFAULT: '#C49A45',
          hover: '#B38936',
          light: '#DFC383',
        },
        ink: {
          DEFAULT: '#26352D',
          muted: '#53625A',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px rgba(18, 61, 43, 0.08)',
        card: '0 10px 25px -5px rgba(18, 61, 43, 0.08), 0 4px 10px -4px rgba(18, 61, 43, 0.04)',
      },
    },
  },
  plugins: [],
};
