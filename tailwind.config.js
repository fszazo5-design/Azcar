/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Tajawal', 'system-ui', 'sans-serif'],
        quran: ['Amiri', 'serif'],
      },
      colors: {
        primary: {
          50: '#effaf4', 100: '#d6f2e3', 200: '#aee4c9', 300: '#7ccfa9', 400: '#45b685', 500: '#1f9a6a',
          600: '#0f7a55', 700: '#0c6446', 800: '#0a4f38', 900: '#083d2c', 950: '#04251a',
        },
        gold: { 50: '#fbf6e8', 100: '#f4e8c3', 200: '#ead38b', 300: '#dfbd5c', 400: '#d1a53d', 500: '#b88a28', 600: '#926a1e' },
        accent: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316',
          600: '#ea580c',
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
        },
        success: {
          50: '#f0fdf4',
          100: '#dcfce7',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
        },
        warning: {
          50: '#fffbeb',
          100: '#fef3c7',
          500: '#f59e0b',
          600: '#d97706',
        },
        error: {
          50: '#fef2f2',
          100: '#fee2e2',
          500: '#ef4444',
          600: '#dc2626',
        },
      },
      keyframes: {
        pop: {
          '0%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.3)' },
          '100%': { transform: 'scale(1)' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          '0%': { opacity: '0', transform: 'translateX(-100%)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(20,184,166,0.3)' },
          '50%': { boxShadow: '0 0 40px rgba(20,184,166,0.6)' },
        },
      },
      animation: {
        pop: 'pop 0.3s ease-in-out',
        fadeUp: 'fadeUp 0.5s ease-out',
        slideIn: 'slideIn 0.4s ease-out',
        glowPulse: 'glowPulse 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
