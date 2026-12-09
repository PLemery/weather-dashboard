/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: '#0b1f45', 2: '#16306a' },
        ground: '#eef2f7',
        ink: { DEFAULT: '#0f1b2d', 2: '#4a5a70' },
        line: { DEFAULT: '#dbe3ee', soft: '#e6ecf3' },
        accent: '#1d5fd1',   // clear-sky blue: glyphs, focus, caret, chart line
        steel: '#b7c4d6',    // scrollbar thumb, chart cursor
        rain: '#1f6fd6',
      },
      fontFamily: {
        sans: ['Barlow', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        module: '0 1px 2px rgba(15,27,45,0.06), 0 6px 16px -4px rgba(15,27,45,0.08)',
        pop: '0 12px 32px -8px rgba(11,31,69,0.35)',
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
}

export default config
