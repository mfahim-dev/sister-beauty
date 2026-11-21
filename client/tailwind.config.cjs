/** @type {import('tailwindcss').Config} */
// Colour values live as CSS variables in src/styles/index.css (see DESIGN.md).
// Using variables means another studio can re-theme the site without touching components.
const token = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;

// Legacy names still used by the admin pages and modals. They point at the new
// tokens so those screens re-colour without a rewrite. Replace them with the real
// token names as each admin component is split out of AdminDashboard.jsx.
const neutralRamp = {
  50: token('porcelain'),
  100: token('sunken'),
  200: 'rgb(var(--c-lash) / 0.14)',
  300: 'rgb(var(--c-lash) / 0.24)',
  400: 'rgb(var(--c-lash) / 0.4)',
  500: token('lash-soft'),
  600: token('lash-soft'),
  700: token('lash'),
  800: token('lash'),
  900: token('lash'),
};
const statusRamp = (name) => ({
  50: `rgb(var(--c-${name}) / 0.06)`,
  100: `rgb(var(--c-${name}) / 0.1)`,
  200: `rgb(var(--c-${name}) / 0.28)`,
  300: `rgb(var(--c-${name}) / 0.4)`,
  400: token(name),
  500: token(name),
  600: token(name),
  700: token(name),
  800: token(name),
  900: token(name),
});

module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        porcelain: token('porcelain'),
        surface: token('surface'),
        sunken: token('sunken'),
        lash: { DEFAULT: token('lash'), soft: token('lash-soft') },
        rule: 'rgb(var(--c-lash) / 0.14)',
        patch: { DEFAULT: token('patch'), ink: token('patch-ink') },
        ok: token('ok'),
        warn: token('warn'),
        error: token('error'),

        // --- legacy aliases (admin + modals) ---
        rosegold: neutralRamp,
        ink: token('lash'),
        wine: token('lash'),
        gold: token('patch-ink'),
        warmgrey: token('lash-soft'),
        stone: neutralRamp,
        rose: statusRamp('error'),
        red: statusRamp('error'),
        amber: statusRamp('warn'),
        emerald: statusRamp('ok'),
        green: statusRamp('ok'),
      },
      fontFamily: {
        display: ['Gloock', 'Georgia', 'serif'],
        body: ['"Albert Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"Albert Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        // DESIGN.md scale (~1.25)
        'step--1': ['0.8125rem', { lineHeight: '1.4' }],
        'step-0': ['0.9375rem', { lineHeight: '1.5' }],
        'step-1': ['1.0625rem', { lineHeight: '1.55' }],
        'step-2': ['1.3125rem', { lineHeight: '1.3' }],
        'step-3': ['1.6875rem', { lineHeight: '1.15' }],
        'step-4': ['2.125rem', { lineHeight: '1.1' }],
        'step-5': ['2.6875rem', { lineHeight: '1.06' }],
        'step-6': ['3.375rem', { lineHeight: '1.04' }],
        'step-7': ['4.25rem', { lineHeight: '1.02' }],
      },
      borderRadius: {
        control: '8px',
        panel: '16px',
      },
      maxWidth: {
        page: '1200px',
        prose: '66ch',
      },
      screens: {
        xs: '475px',
        '3xl': '1728px',
        '4xl': '1920px',
      },
    },
  },
  plugins: [],
};
