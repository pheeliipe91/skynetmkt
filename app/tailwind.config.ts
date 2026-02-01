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
        bg: {
          DEFAULT: '#0a0a0f',
          surface: '#0f0f15',
          elevated: '#1a1a22',
        },
        neon: {
          green: '#22c55e',
          pink: '#f43f5e',
          blue: '#3b82f6',
          purple: '#a855f7',
          yellow: '#eab308',
        }
      },
    },
  },
  plugins: [],
}
export default config
