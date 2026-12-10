/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#005341',
        'primary-container': '#006d56',
        'on-primary': '#ffffff',
        secondary: '#3d6658',
        'secondary-container': '#bfeada',
        'on-secondary-container': '#002119',
        tertiary: '#6b3b00',
        'tertiary-container': '#ffddb8',
        'tertiary-accent': '#8c4f00',
        surface: '#f7faf8',
        'surface-low': '#f1f4f2',
        'surface-lowest': '#ffffff',
        'outline-variant': '#bec9c3',
      },
      fontFamily: {
        display: ['Manrope', 'sans-serif'],
        sans: ['Plus Jakarta Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        soft: '0 1px 3px 0 rgba(0, 83, 65, 0.04), 0 6px 20px -4px rgba(15, 23, 42, 0.05)',
        elevated: '0 12px 32px -8px rgba(0, 83, 65, 0.12), 0 4px 12px -2px rgba(15, 23, 42, 0.06)',
      },
    },
  },
  plugins: [],
};
