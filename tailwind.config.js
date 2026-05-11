tailwind.config = {
  theme: {
    extend: {
      fontFamily: {
        sans: ['Geist', 'ui-sans-serif', 'system-ui'],
        mono: ['Geist Mono', 'ui-monospace', 'monospace'],
        serif: ['"Instrument Serif"', 'serif'],
      },
      colors: {
        ink: {
          900: '#171615',
          800: '#2a2826',
          700: '#3d3a37',
          600: '#615c57',
          500: '#8a847d',
          400: '#b3ada5',
        },
        paper: {
          50:  '#fdfcfa',
          100: '#faf8f5',
          150: '#f5f2ec',
          200: '#ece8e0',
          300: '#dcd6cb',
        },
        ember: {
          50:  '#fbf3ec',
          100: '#f3e1d2',
          500: '#b8593a',
          600: '#9c4a30',
          700: '#7a3925',
        },
      },
      boxShadow: {
        'drawer': '-24px 0 60px -20px rgba(23,22,21,0.18), -4px 0 12px -4px rgba(23,22,21,0.08)',
        'subtle': '0 1px 0 rgba(23,22,21,0.04), 0 1px 2px rgba(23,22,21,0.04)',
      }
    }
  }
}
