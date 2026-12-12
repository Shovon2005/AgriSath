/** @type {import('tailwindcss').Config} */
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

module.exports = {
  darkMode: ['class', '[data-theme="dark"]'],
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    container: { center: true, padding: { DEFAULT: '1rem', sm: '1.5rem', lg: '2rem' } },
    extend: {
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      colors: {
        surface: token('surface'),
        card: token('card'),
        sunken: token('sunken'),
        ink: token('ink'),
        muted: token('muted'),
        line: token('line'),
        leaf: { DEFAULT: token('leaf'), soft: token('leaf-soft'), deep: token('leaf-deep') },
        saffron: { DEFAULT: token('saffron'), soft: token('saffron-soft') },
        clay: { DEFAULT: token('clay'), soft: token('clay-soft') },
        sky: { DEFAULT: token('sky'), soft: token('sky-soft') },
        'on-accent': token('on-accent'),
      },
      borderRadius: { control: '6px', card: '12px', hero: '20px' },
      boxShadow: {
        card: '0 1px 0 rgb(var(--line) / 0.6), 0 6px 18px -10px rgb(var(--shadow) / 0.28)',
        lift: '0 1px 0 rgb(var(--line) / 0.6), 0 18px 36px -18px rgb(var(--shadow) / 0.4)',
        focus: '0 0 0 3px rgb(var(--leaf) / 0.35)',
      },
      fontSize: {
        'display-xl': ['clamp(2.75rem, 6vw, 5rem)', { lineHeight: '1.02', letterSpacing: '-0.02em' }],
        'display-lg': ['clamp(2rem, 4vw, 3.25rem)', { lineHeight: '1.08', letterSpacing: '-0.015em' }],
        'display-md': ['clamp(1.5rem, 2.5vw, 2rem)', { lineHeight: '1.15', letterSpacing: '-0.01em' }],
      },
      keyframes: {
        rise: { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'none' } },
        fade: { from: { opacity: '0' }, to: { opacity: '1' } },
        draw: { from: { strokeDashoffset: '1' }, to: { strokeDashoffset: '0' } },
        shimmer: { from: { backgroundPosition: '200% 0' }, to: { backgroundPosition: '-200% 0' } },
        pop: { '0%': { transform: 'scale(.96)', opacity: '0' }, '100%': { transform: 'scale(1)', opacity: '1' } },
      },
      animation: {
        rise: 'rise .45s cubic-bezier(.2,.7,.2,1) both',
        fade: 'fade .3s ease-out both',
        draw: 'draw 1.6s ease-out both',
        shimmer: 'shimmer 1.8s linear infinite',
        pop: 'pop .18s ease-out both',
      },
    },
  },
  plugins: [],
};
