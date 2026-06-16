import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          DEFAULT: '#D4AF37',
          light: '#F0D060',
          dark: '#B8941F',
          muted: 'rgba(212,175,55,0.15)',
        },
        dark: {
          DEFAULT: '#0A0A0F',
          card: '#111118',
          border: '#1E1E2E',
          hover: '#16161F',
          muted: '#1A1A26',
        },
        brand: {
          green: '#10B981',
          red: '#EF4444',
          blue: '#3B82F6',
          purple: '#8B5CF6',
          orange: '#F59E0B',
        },
      },
      fontFamily: {
        inter: ['Inter', 'sans-serif'],
        playfair: ['"Playfair Display"', 'serif'],
      },
      borderRadius: {
        xl: '12px',
        '2xl': '16px',
        '3xl': '24px',
      },
      boxShadow: {
        gold: '0 0 20px rgba(212,175,55,0.15)',
        card: '0 1px 3px rgba(0,0,0,0.4)',
        glow: '0 0 40px rgba(212,175,55,0.08)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease forwards',
        'slide-up': 'slideUp 0.5s ease forwards',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
        'ken-burns': 'kenBurns 10s ease-in-out forwards',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.5' },
        },
        kenBurns: {
          from: { transform: 'scale(1.05)' },
          to: { transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
}

export default config
