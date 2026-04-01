/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Syne"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        void: '#03040a',
        abyss: '#060912',
        deep: '#0b1020',
        surface: '#111827',
        panel: '#151d2e',
        border: 'rgba(255,255,255,0.08)',
        neon: { blue: '#3b82f6', cyan: '#06b6d4', violet: '#8b5cf6', pink: '#ec4899' },
      },
      backgroundImage: {
        'grad-main': 'linear-gradient(135deg, #03040a 0%, #060d1a 50%, #0a0618 100%)',
        'grad-card': 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)',
        'grad-neon': 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
        'grad-success': 'linear-gradient(135deg, #10b981 0%, #06b6d4 100%)',
        'grad-danger': 'linear-gradient(135deg, #ef4444 0%, #f97316 100%)',
      },
      boxShadow: {
        'glow-blue': '0 0 30px rgba(59,130,246,0.3)',
        'glow-violet': '0 0 30px rgba(139,92,246,0.3)',
        'glass': '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)',
        'card': '0 4px 24px rgba(0,0,0,0.5)',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4,0,0.6,1) infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        float: { '0%,100%': { transform: 'translateY(0px)' }, '50%': { transform: 'translateY(-8px)' } },
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
      },
      backdropBlur: { xs: '2px' },
    },
  },
  plugins: [],
}
