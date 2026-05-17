/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: '#212121',
        sidebar: '#171717',
        input: '#2F2F2F',
        border: '#3D3D3D',
        hover: '#2A2A2A',
        'text-primary': '#ECECEC',
        'text-muted': '#8E8EA0',
        'text-faint': '#585858',
      },
      fontFamily: {
        sans: ['"Inter"', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
