/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#EEF2FF',
          100: '#E0E7FF',
          500: '#6366F1',
          600: '#4F46E5', // Primary
          700: '#4338CA',
          800: '#3730A3', // Primary dark
          900: '#312E81',
        },
        nude: {
          25: '#FDFCF9',
          50: '#FAF7F2',   // Warm Alabaster / Cashmere
          100: '#F4EFE6',  // Warm Sand Ivory
          150: '#ECE5D8',  // Soft Oatmeal
          200: '#E3D9C9',  // Linen Nude
          300: '#CFBFAB',  // Muted Sandstone
          400: '#B8A48D',  // Executive Camel
          500: '#9C856E',  // Warm Taupe
          600: '#7F6A54',  // Bronze Mocha
          700: '#63513F',  // Deep Espresso
          800: '#44372A',  // Rich Coffee
          900: '#281F17',  // Charcoal Espresso
          950: '#18130E',  // Warm Night
        },
        safe: {
          50: '#ECFDF5',
          100: '#D1FAE5',
          500: '#10B981',
          600: '#059669',
        },
        review: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          500: '#F59E0B',
          600: '#D97706',
        },
        danger: {
          50: '#FEF2F2',
          100: '#FEE2E2',
          500: '#EF4444',
          600: '#DC2626',
        },
        ink: '#0F172A',
        surface: '#F1F5F9',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      borderRadius: {
        card: '12px',
        btn: '8px',
      },
    },
  },
  plugins: [],
}
