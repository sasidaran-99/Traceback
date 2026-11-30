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
        'canvas': 'rgb(var(--trace-canvas) / <alpha-value>)',
        'surface': 'rgb(var(--trace-surface) / <alpha-value>)',
        'raised': 'rgb(var(--trace-raised) / <alpha-value>)',
        'line': 'rgb(var(--trace-line) / <alpha-value>)',
        'ink': 'rgb(var(--trace-ink) / <alpha-value>)',
        'secondary': 'rgb(var(--trace-secondary) / <alpha-value>)',
        'muted': 'rgb(var(--trace-muted) / <alpha-value>)',
        'signal': 'rgb(var(--trace-signal) / <alpha-value>)',
        'link': 'rgb(var(--trace-link) / <alpha-value>)',

        // TraceBack 2.0 Neutral Graphite Design Tokens
        'bg-app': 'rgb(var(--trace-canvas) / <alpha-value>)',
        'bg-sidebar': '#0E1216',
        'bg-surface': 'rgb(var(--trace-surface) / <alpha-value>)',
        'bg-elevated': 'rgb(var(--trace-raised) / <alpha-value>)',
        'bg-code': 'rgb(var(--trace-canvas) / <alpha-value>)',

        'border-subtle': '#1F262E',
        'border-default': 'rgb(var(--trace-line) / <alpha-value>)',
        'border-strong': '#3D4856',

        'text-primary': 'rgb(var(--trace-ink) / <alpha-value>)',
        'text-secondary': 'rgb(var(--trace-secondary) / <alpha-value>)',
        'text-muted': 'rgb(var(--trace-muted) / <alpha-value>)',
        'text-disabled': '#434D5C',

        // Interaction tokens
        'accent': 'rgb(var(--trace-link) / <alpha-value>)',
        'accent-primary': '#7FA3C4',
        'accent-primary-hover': '#457CAB',
        'accent-secondary': '#7FA3C4',
        'action': '#3A6C96',
        'action-hover': '#457CAB',

        // Semantic status tokens
        'success': '#4FA88A',
        'warning': '#C9A24A',
        'error': '#C86A6A',
        'verdict-insufficient': '#7C8796',
        'verdict-pending': '#6E9CC4',

        // Mapped palettes for backward compatibility and clean forensic styling
        workbench: {
          'bg-app': 'rgb(var(--trace-canvas) / <alpha-value>)',
          'bg-sidebar': '#0E1216',
          'bg-surface': 'rgb(var(--trace-surface) / <alpha-value>)',
          'bg-elevated': 'rgb(var(--trace-raised) / <alpha-value>)',
          'bg-code': 'rgb(var(--trace-canvas) / <alpha-value>)',
          'border-subtle': '#1F262E',
          'border-default': 'rgb(var(--trace-line) / <alpha-value>)',
          'border-strong': '#3D4856',
        },
        forensic: {
          'text-primary': 'rgb(var(--trace-ink) / <alpha-value>)',
          'text-secondary': 'rgb(var(--trace-secondary) / <alpha-value>)',
          'text-muted': 'rgb(var(--trace-muted) / <alpha-value>)',
          'text-disabled': '#434D5C',
          'text-on-accent': '#0C1014',
          'accent-amber': '#7FA3C4',
          'accent-amber-hover': '#457CAB',
          'accent-steel': '#7FA3C4',
          'accent-violet': '#7FA3C4',
          'status-success': '#4FA88A',
          'status-warning': '#C9A24A',
          'status-error': '#C86A6A',
          'status-info': '#7FA3C4',
          'verdict-confirmed': '#4FA88A',
          'verdict-probable': '#C9A24A',
          'verdict-insufficient': '#7C8796',
          'verdict-pending': '#6E9CC4',
          'verdict-failed': '#C86A6A',
        },
        dark: {
          950: '#0C1014',
          900: '#141A20',
          850: '#0E1216',
          800: '#1A2129',
          750: '#222B35',
          700: '#2A323C',
          600: '#3D4856',
          500: '#434D5C',
          400: '#6B7585',
          300: '#A7B0BC',
          200: '#CCD3DE',
          100: '#E4E8EE',
        },
        brand: {
          amber: '#7FA3C4',
          blue: '#7FA3C4',
          emerald: '#4FA88A',
          rose: '#C86A6A',
          purple: '#7FA3C4',
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'IBM Plex Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
