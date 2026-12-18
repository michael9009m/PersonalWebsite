const withVar = (name) => `rgb(var(${name}) / <alpha-value>)`;

module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Geist', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        serif: ['"Instrument Serif"', 'ui-serif', 'Georgia', 'serif'],
      },
      // Every color reads from CSS variables, so switching data-theme on <html>
      // re-skins the whole site with no React re-render of individual components.
      colors: {
        bg: withVar('--bg'),
        surface: withVar('--surface'),
        elevated: withVar('--elevated'),
        line: withVar('--line'),
        ink: withVar('--text'),
        muted: withVar('--muted'),
        accent: withVar('--accent'),
        accent2: withVar('--accent-2'),
        onaccent: withVar('--on-accent'),
      },
      maxWidth: {
        page: '72rem',
      },
    },
  },
  plugins: [],
};
