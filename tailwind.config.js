/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        midnight: '#0B0F19',
        surface: '#131B2E',
        'surface-soft': '#182136',
        emerald: {
          DEFAULT: '#10B981',
          soft: '#34D399',
          dark: '#059669',
        },
        indigo: {
          DEFAULT: '#6366F1',
          soft: '#818CF8',
          dark: '#4F46E5',
        },
        coral: {
          DEFAULT: '#F43F5E',
          soft: '#FB7185',
          dark: '#E11D48',
        },
        gold: {
          DEFAULT: '#F59E0B',
          soft: '#FBBF24',
        },
        ink: {
          50: '#F8FAFC',
          100: '#E7ECF5',
          200: '#C6D0E1',
          300: '#97A6C0',
          400: '#6F809E',
          500: '#51627F',
          600: '#3B4A64',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', '"Plus Jakarta Sans"', 'sans-serif'],
      },
      opacity: Object.fromEntries(
        Array.from({ length: 101 }, (_, index) => [index, String(index / 100)]),
      ),
      spacing: {
        4.5: '1.125rem',
      },
      boxShadow: {
        card: '0 24px 70px -30px rgba(0,0,0,0.75)',
        glow: '0 0 60px -12px rgba(16,185,129,0.35)',
        'glow-indigo': '0 0 50px -12px rgba(99,102,241,0.5)',
        'glow-coral': '0 0 50px -12px rgba(244,63,94,0.4)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(.94) translateY(12px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(16,185,129,0.25)' },
          '50%': { boxShadow: '0 0 0 10px rgba(16,185,129,0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        'pop-in': {
          '0%': { opacity: '0', transform: 'scale(.8)' },
          '60%': { opacity: '1', transform: 'scale(1.03)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        'fade-up': 'fade-up .5s cubic-bezier(.22,1,.36,1) both',
        'fade-in': 'fade-in .25s ease-out both',
        'scale-in': 'scale-in .35s cubic-bezier(.22,1,.36,1) both',
        'pulse-glow': 'pulse-glow 2.4s ease-in-out infinite',
        float: 'float 5s ease-in-out infinite',
        'pop-in': 'pop-in .45s cubic-bezier(.22,1,.36,1) both',
      },
    },
  },
  plugins: [],
}
