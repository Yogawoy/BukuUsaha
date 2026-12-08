/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
    './features/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    fontFamily: {
      sans: ['Inter_400Regular'],
      medium: ['Inter_500Medium'],
      semibold: ['Inter_600SemiBold'],
      bold: ['Inter_700Bold'],
      'inter-regular': ['Inter_400Regular'],
      'inter-medium': ['Inter_500Medium'],
      'inter-semibold': ['Inter_600SemiBold'],
      'inter-bold': ['Inter_700Bold'],
    },
    extend: {
      colors: {
        'brand-primary': '#0B6B4F',
        'brand-dark': '#064E3B',
        'brand-accent': '#10A37F',
        'brand-soft': '#E6F4EF',
        'brand-soft-border': '#B7E4D5',
        'bg-canvas': '#F6F8F9',
        'bg-surface': '#FFFFFF',
        'bg-subtle': '#EEF2F6',
        'border-default': '#E2E8F0',
        'text-primary': '#0F172A',
        'text-secondary': '#64748B',
        'text-muted': '#94A3B8',
        'semantic-income': '#059669',
        'semantic-danger': '#DC2626',
        'semantic-warning': '#B45309',
      },
      backgroundColor: {
        canvas: '#F6F8F9',
        surface: '#FFFFFF',
        subtle: '#EEF2F6',
      },
      borderColor: {
        default: '#E2E8F0',
      },
      textColor: {
        primary: '#0F172A',
        secondary: '#64748B',
        muted: '#94A3B8',
      },
      fontSize: {
        'display-hero': ['30px', { lineHeight: '36px', letterSpacing: '-0.5px' }],
        'title-screen': ['20px', { lineHeight: '26px', letterSpacing: '-0.3px' }],
        'title-section': ['16px', { lineHeight: '22px', letterSpacing: '-0.2px' }],
        'title-item': ['14px', { lineHeight: '20px', letterSpacing: '0px' }],
        'body-regular': ['14px', { lineHeight: '21px', letterSpacing: '0px' }],
        'label-control': ['13px', { lineHeight: '18px', letterSpacing: '0px' }],
        'caption-meta': ['12px', { lineHeight: '16px', letterSpacing: '0px' }],
      },
    },
  },
  plugins: [],
};
