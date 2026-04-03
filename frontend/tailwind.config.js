/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html","./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        mono:    ['"Share Tech Mono"', '"Fira Code"', 'monospace'],
        display: ['"Orbitron"', 'sans-serif'],
        body:    ['"Rajdhani"', 'sans-serif'],
      },
      animation: {
        'scanline': 'scanline 6s linear infinite',
        'flicker':  'flicker 0.15s infinite',
        'pulse-ring': 'pulseRing 1.8s ease-out infinite',
        'slide-up': 'slideUp 0.35s ease-out',
        'fade-in':  'fadeIn 0.25s ease-out',
        'blink':    'blink 1s step-end infinite',
        'march':    'march 0.6s linear infinite',
      },
      keyframes: {
        scanline:  { '0%': {top:'-5%'}, '100%': {top:'105%'} },
        flicker:   { '0%,100%': {opacity:1}, '50%': {opacity:0.92} },
        pulseRing: { '0%': {transform:'scale(1)',opacity:0.8}, '100%': {transform:'scale(2.4)',opacity:0} },
        slideUp:   { from: {opacity:0, transform:'translateY(12px)'}, to: {opacity:1, transform:'translateY(0)'} },
        fadeIn:    { from: {opacity:0}, to: {opacity:1} },
        blink:     { '0%,100%': {opacity:1}, '50%': {opacity:0} },
        march:     { to: {strokeDashoffset: '-16'} },
      }
    }
  },
  plugins: [],
}
