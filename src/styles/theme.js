// Theme configuration for the entire application
const theme = {
  colors: {
    primary: '#3B82F6', // Blue-600
    secondary: '#6B7280', // Gray-500
    success: '#10B981', // Green-500
    warning: '#F59E0B', // Amber-500
    danger: '#EF4444', // Red-500
    info: '#3B82F6', // Blue-500
    light: '#F9FAFB', // Gray-50
    dark: '#1F2937', // Gray-800
    white: '#FFFFFF',
    black: '#000000',
    background: {
      light: '#F9FAFB', // Gray-50
      dark: '#111827', // Gray-900
    },
    text: {
      light: '#1F2937', // Gray-800
      dark: '#F9FAFB', // Gray-50
    },
    border: {
      light: '#E5E7EB', // Gray-200
      dark: '#374151', // Gray-700
    },
    card: {
      light: '#FFFFFF',
      dark: '#1F2937', // Gray-800
    }
  },
  fonts: {
    body: 'Inter, system-ui, sans-serif',
    heading: 'Inter, system-ui, sans-serif',
  },
  fontSizes: {
    xs: '0.75rem',
    sm: '0.875rem',
    md: '1rem',
    lg: '1.125rem',
    xl: '1.25rem',
    '2xl': '1.5rem',
    '3xl': '1.875rem',
    '4xl': '2.25rem',
    '5xl': '3rem',
  },
  borderRadius: {
    none: '0',
    sm: '0.125rem',
    md: '0.375rem',
    lg: '0.5rem',
    xl: '0.75rem',
    '2xl': '1rem',
    '3xl': '1.5rem',
    full: '9999px',
  },
  shadows: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
  },
  spacing: {
    px: '1px',
    0: '0',
    0.5: '0.125rem',
    1: '0.25rem',
    1.5: '0.375rem',
    2: '0.5rem',
    2.5: '0.625rem',
    3: '0.75rem',
    3.5: '0.875rem',
    4: '1rem',
    5: '1.25rem',
    6: '1.5rem',
    7: '1.75rem',
    8: '2rem',
    9: '2.25rem',
    10: '2.5rem',
    12: '3rem',
    14: '3.5rem',
    16: '4rem',
    20: '5rem',
    24: '6rem',
    28: '7rem',
    32: '8rem',
    36: '9rem',
    40: '10rem',
    44: '11rem',
    48: '12rem',
    52: '13rem',
    56: '14rem',
    60: '15rem',
    64: '16rem',
    72: '18rem',
    80: '20rem',
    96: '24rem',
  },
  // Chart colors for consistent data visualization
  chartColors: {
    primary: ['#3B82F6', '#60A5FA', '#93C5FD', '#BFDBFE', '#DBEAFE'],
    secondary: ['#6B7280', '#9CA3AF', '#D1D5DB', '#E5E7EB', '#F3F4F6'],
    success: ['#10B981', '#34D399', '#6EE7B7', '#A7F3D0', '#D1FAE5'],
    warning: ['#F59E0B', '#FBBF24', '#FCD34D', '#FDE68A', '#FEF3C7'],
    danger: ['#EF4444', '#F87171', '#FCA5A5', '#FECACA', '#FEE2E2'],
    mixed: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6']
  }
};

export default theme;