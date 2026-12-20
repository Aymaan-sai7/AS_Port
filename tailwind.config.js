/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,ts}"],
  theme: {
    extend: {
      colors: {
        'bg-base': 'rgb(var(--color-bg-base) / <alpha-value>)',
        'bg-raised': 'rgb(var(--color-bg-raised) / <alpha-value>)',
        'bg-raised-2': 'rgb(var(--color-bg-raised-2) / <alpha-value>)',
        'border-subtle': 'rgb(var(--color-border-subtle) / <alpha-value>)',
        'text-primary': 'rgb(var(--color-text-primary) / <alpha-value>)',
        'text-secondary': 'rgb(var(--color-text-secondary) / <alpha-value>)',
        'text-tertiary': 'rgb(var(--color-text-tertiary) / <alpha-value>)',
        brand: {
          DEFAULT: 'rgb(var(--color-brand) / <alpha-value>)',
          strong: 'rgb(var(--color-brand-strong) / <alpha-value>)',
          deep: 'rgb(var(--color-brand-deep) / <alpha-value>)',
          light: 'rgb(var(--color-brand-light) / <alpha-value>)',
        },
        surface: {
          code: 'rgb(var(--color-surface-code) / <alpha-value>)',
          warm: 'rgb(var(--color-surface-warm) / <alpha-value>)',
          inset: 'rgb(var(--color-surface-inset) / <alpha-value>)',
          nav: 'rgb(var(--color-surface-nav) / <alpha-value>)',
        },
        ink: 'rgb(var(--color-ink) / <alpha-value>)',
        whatsapp: 'rgb(var(--color-whatsapp) / <alpha-value>)',
        wine: 'rgb(var(--color-wine) / <alpha-value>)',
        syntax: {
          red: 'rgb(var(--color-syntax-red) / <alpha-value>)',
          yellow: 'rgb(var(--color-syntax-yellow) / <alpha-value>)',
          green: 'rgb(var(--color-syntax-green) / <alpha-value>)',
          comment: 'rgb(var(--color-syntax-comment) / <alpha-value>)',
          keyword: 'rgb(var(--color-syntax-keyword) / <alpha-value>)',
          property: 'rgb(var(--color-syntax-property) / <alpha-value>)',
          string: 'rgb(var(--color-syntax-string) / <alpha-value>)',
          line: 'rgb(var(--color-syntax-line) / <alpha-value>)',
          cursor: 'rgb(var(--color-syntax-cursor) / <alpha-value>)',
        },
      },
      fontFamily: {
        oswald: ['"Oswald Variable"', 'Oswald', 'sans-serif'],
        fraunces: ['"Fraunces Variable"', 'Fraunces', 'serif'],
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