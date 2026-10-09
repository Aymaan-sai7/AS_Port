/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,ts}"],
  theme: {
    extend: {
      colors: {
        'bg-base': '#000000',
        'bg-raised': '#0f0f0f',
        'bg-raised-2': '#1a1a1a',
        'border-subtle': '#2a2a2a',
        'text-primary': '#f5f5f0',
        'text-secondary': '#8a8a85',
        'text-tertiary': '#5a5a56',
      },
fontFamily: {
  oswald: ['Oswald', 'sans-serif'],
  fraunces: ['Fraunces', 'serif'],
  mono: ['"JetBrains Mono"', 'monospace'],
},
      maxWidth: { content: '1200px' },
  width: { 'nav-full': '80%', 'nav-shrink': '60%' },
  keyframes: {
    marquee: {
      '0%': { transform: 'translateX(0%)' },
      '100%': { transform: 'translateX(-50%)' },
    },
  },
  animation: {
    marquee: 'marquee 22s linear infinite',
  },
    },
  },
  plugins: [],
};
