/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#F1F6F3',
          100: '#DCE9E1',
          200: '#B9D3C4',
          500: '#356B53',
          700: '#214E3A',
          800: '#1B4332',
          900: '#143326',
        },
        sage: {
          50: '#F4F7F5',
          100: '#E3EBE6',
          400: '#769686',
          500: '#527262',
          600: '#425E50',
        },
        cream: {
          50: '#FAF7F2',
          100: '#F3EDE2',
          200: '#E8E1D4',
          300: '#D9CEBC',
        },
        gold: {
          50: '#FBF6EC',
          100: '#F4E8CD',
          400: '#CA9E4F',
          500: '#B88A3E',
          600: '#9F7530',
        },
        charcoal: {
          500: '#525D57',
          700: '#313B35',
          900: '#1C2420',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 8px 30px -12px rgba(27, 67, 50, 0.08)',
        'card-hover': '0 16px 36px -12px rgba(27, 67, 50, 0.14)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
};
