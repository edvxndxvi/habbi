/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // estados de progresso (requisitos, seção 2.4)
        status: {
          done: '#16a34a',
          partial: '#f97316',
          missed: '#dc2626',
          paused: '#9ca3af',
        },
      },
    },
  },
  plugins: [],
};
