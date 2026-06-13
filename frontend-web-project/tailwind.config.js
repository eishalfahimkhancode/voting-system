/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
          DEFAULT: '#16a34a', // Replaced blue with green-600
        },
        emerald: {
          DEFAULT: '#10b981',
        },
        pakistan: {
          green: '#01411C',
          light: '#1a7a3c',
          gold: '#C8A951',
        },
        surface: "#ffffff",
        "on-surface": "#0f172a",
        "surface-variant": "#f8fafc",
        "on-surface-variant": "#475569",
        outline: "#cbd5e1",
        "outline-variant": "#e2e8f0",
        "primary-container": "#dcfce7", // green-100
        "on-primary-container": "#14532d", // green-900
        "on-primary": "#ffffff",
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'serif'],
        urdu: ['Noto Nastaliq Urdu', 'serif'],
        'body-md': ['Inter'],
        'headline-lg': ['Plus Jakarta Sans'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.6s ease-out',
        'pulse-slow': 'pulse 3s infinite',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { transform: 'translateY(20px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
        float: { '0%, 100%': { transform: 'translateY(0px)' }, '50%': { transform: 'translateY(-10px)' } },
      },
      backgroundImage: {
        'pakistan-gradient': 'linear-gradient(135deg, #01411C 0%, #1a7a3c 50%, #01411C 100%)',
        'gold-gradient': 'linear-gradient(135deg, #C8A951 0%, #f0d060 50%, #C8A951 100%)',
      }
    },
  },
  plugins: [],
}
