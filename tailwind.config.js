/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Fredoka Variable"', 'system-ui', 'sans-serif'],
      },
      colors: {
        bgtop: '#1A0B3D',
        bgbottom: '#3B1578',
        cat: 'var(--cat-color)',
      },
      keyframes: {
        wobble: {
          '0%, 100%': { transform: 'rotate(-2deg)' },
          '50%': { transform: 'rotate(2deg)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        heartbeat: {
          '0%, 100%': { transform: 'scale(1)' },
          '14%': { transform: 'scale(1.08)' },
          '28%': { transform: 'scale(1)' },
          '42%': { transform: 'scale(1.08)' },
          '70%': { transform: 'scale(1)' },
        },
        'pulse-soft': {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.04)' },
        },
        drift: {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '33%': { transform: 'translate(40px, -30px) scale(1.1)' },
          '66%': { transform: 'translate(-30px, 20px) scale(0.95)' },
        },
        'frenzy-bg': {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
      },
      animation: {
        wobble: 'wobble 3s ease-in-out infinite',
        shimmer: 'shimmer 1.6s linear infinite',
        heartbeat: 'heartbeat 1s ease-in-out infinite',
        'pulse-soft': 'pulse-soft 1.2s ease-in-out infinite',
        drift: 'drift 18s ease-in-out infinite',
        'frenzy-bg': 'frenzy-bg 3s ease infinite',
      },
    },
  },
  plugins: [],
};
