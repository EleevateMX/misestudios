/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Paleta institucional UVM (azul + acento dorado). Centralizada: ajusta aquí.
        uvm: {
          50: '#eef5fc',
          100: '#d9e8f7',
          200: '#b3d0ef',
          300: '#80aee0',
          400: '#4a86cf',
          500: '#2767b4',
          600: '#00529b', // Azul UVM principal
          700: '#013f78',
          800: '#042f59',
          900: '#07223f',
          950: '#04162b',
        },
        gold: {
          400: '#f6b62a',
          500: '#f2a900', // Acento dorado
          600: '#d18f00',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'Avenir', 'Helvetica', 'Arial', 'sans-serif'],
        display: ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px 0 rgb(0 0 0 / 0.04), 0 4px 16px -2px rgb(7 34 63 / 0.08)',
        'card-hover': '0 4px 12px -2px rgb(0 0 0 / 0.08), 0 12px 32px -4px rgb(7 34 63 / 0.16)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.4s ease-out both',
      },
    },
  },
  plugins: [],
}
