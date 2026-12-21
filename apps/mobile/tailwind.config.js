/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      // valores claro/escuro em src/global.css; lime, indigo e ink são fixos
      colors: {
        background: {
          DEFAULT: 'rgb(var(--background) / <alpha-value>)',
        },
        foreground: 'rgb(var(--foreground) / <alpha-value>)',
        card: {
          DEFAULT: 'rgb(var(--card) / <alpha-value>)',
          foreground: 'rgb(var(--card-foreground) / <alpha-value>)',
        },
        popover: {
          DEFAULT: 'rgb(var(--popover) / <alpha-value>)',
          foreground: 'rgb(var(--popover-foreground) / <alpha-value>)',
        },
        primary: {
          DEFAULT: 'rgb(var(--primary) / <alpha-value>)',
          foreground: 'rgb(var(--primary-foreground) / <alpha-value>)',
        },
        secondary: {
          DEFAULT: 'rgb(var(--secondary) / <alpha-value>)',
          foreground: 'rgb(var(--secondary-foreground) / <alpha-value>)',
        },
        muted: {
          DEFAULT: 'rgb(var(--muted) / <alpha-value>)',
          foreground: 'rgb(var(--muted-foreground) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'rgb(var(--accent) / <alpha-value>)',
          foreground: 'rgb(var(--accent-foreground) / <alpha-value>)',
        },
        destructive: {
          DEFAULT: 'rgb(var(--destructive) / <alpha-value>)',
          foreground: 'rgb(var(--destructive-foreground) / <alpha-value>)',
        },
        border: {
          DEFAULT: 'rgb(var(--border) / <alpha-value>)',
        },
        input: {
          DEFAULT: 'rgb(var(--input) / <alpha-value>)',
        },
        ring: {
          DEFAULT: 'rgb(var(--ring) / <alpha-value>)',
        },
        track: {
          DEFAULT: 'rgb(var(--track) / <alpha-value>)',
        },
        status: {
          done: {
            DEFAULT: 'rgb(var(--status-done) / <alpha-value>)',
            soft: 'rgb(var(--status-done-soft) / <alpha-value>)',
          },
          partial: {
            DEFAULT: 'rgb(var(--status-partial) / <alpha-value>)',
            soft: 'rgb(var(--status-partial-soft) / <alpha-value>)',
          },
          missed: {
            DEFAULT: 'rgb(var(--status-missed) / <alpha-value>)',
            soft: 'rgb(var(--status-missed-soft) / <alpha-value>)',
          },
          relapse: {
            DEFAULT: 'rgb(var(--status-relapse) / <alpha-value>)',
            soft: 'rgb(var(--status-relapse-soft) / <alpha-value>)',
          },
          paused: {
            DEFAULT: 'rgb(var(--status-paused) / <alpha-value>)',
            soft: 'rgb(var(--status-paused-soft) / <alpha-value>)',
          },
          periodic: {
            DEFAULT: 'rgb(var(--status-periodic) / <alpha-value>)',
            soft: 'rgb(var(--status-periodic-soft) / <alpha-value>)',
          },
        },
        lime: '#D7F75B',
        indigo: {
          DEFAULT: '#2D2DA0',
          deep: '#17174D',
        },
        ink: '#11121E',
      },
      // no Android cada peso é uma família: use font-sans-*, não font-bold
      fontFamily: {
        sans: ['PlusJakartaSans_400Regular'],
        'sans-semibold': ['PlusJakartaSans_600SemiBold'],
        'sans-bold': ['PlusJakartaSans_700Bold'],
        'sans-extrabold': ['PlusJakartaSans_800ExtraBold'],
      },
      fontSize: {
        counter: ['132px', '140px'],
        hero: ['44px', '52px'],
        title: ['32px', '40px'],
        section: ['20px', '28px'],
        body: ['15px', '22px'],
        caption: ['12px', '16px'],
        label: ['11px', '14px'],
      },
      borderRadius: {
        icon: '12px',
        tile: '16px',
        row: '22px',
        card: '28px',
        hero: '34px',
      },
    },
  },
  plugins: [],
};
