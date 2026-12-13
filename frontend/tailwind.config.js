/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        // Editorial "curiosity club" type system
        display: ['Syne', 'system-ui', 'sans-serif'],
        sans: ['Manrope', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        // Warm paper + ink base
        paper: '#f7f7f2',
        paperalt: '#eeede7',
        paperwarm: '#fffefa',
        ink: '#19191e',
        inkdeep: '#101110',
        // Accents
        coral: '#ff7049',
        coraldeep: '#ff6339',
        coralsoft: '#ffc6a9',
        iris: '#344bd6',
        irissoft: '#c7d1f7',
        // Playful category blocks
        mint: '#b3e2dc',
        teal: '#78c9c4',
        lime: '#c1cb93',
        blush: '#f9c7d4',
        sun: '#f6d85d',
      },
      boxShadow: {
        // Hard "sticker" shadow for the zine aesthetic
        pop: '4px 4px 0 0 #19191e',
        popsm: '3px 3px 0 0 #19191e',
        poplg: '6px 6px 0 0 #19191e',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        // Floating background art (after the inspiration's "studio" objects)
        bob: {
          '0%, 100%': { transform: 'translateY(0) rotate(-2deg)' },
          '50%': { transform: 'translateY(-9px) rotate(2deg)' },
        },
        blink: {
          '0%, 42%, 46%, 100%': { transform: 'scaleY(1)' },
          '44%': { transform: 'scaleY(0.1)' },
        },
        wave: {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '50%': { transform: 'rotate(-16deg)' },
        },
      },
      animation: {
        marquee: 'marquee 26s linear infinite',
        bob: 'bob 5s ease-in-out infinite',
        blink: 'blink 4.5s infinite',
        wave: 'wave 1.8s ease-in-out infinite',
        'spin-slow': 'spin 9s linear infinite',
      },
    },
  },
  plugins: [],
};
