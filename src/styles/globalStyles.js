import { createGlobalStyle } from 'styled-components';
import theme from './theme';

const GlobalStyles = createGlobalStyle`
  :root {
    --color-primary: ${theme.colors.primary};
    --color-secondary: ${theme.colors.secondary};
    --color-success: ${theme.colors.success};
    --color-warning: ${theme.colors.warning};
    --color-danger: ${theme.colors.danger};
    --color-info: ${theme.colors.info};
    --color-light: ${theme.colors.light};
    --color-dark: ${theme.colors.dark};
    --color-white: ${theme.colors.white};
    --color-black: ${theme.colors.black};
    
    --font-family: ${theme.fonts.body};
    --border-radius: ${theme.borderRadius.lg};
  }

  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  body {
    font-family: var(--font-family);
    background-color: ${props => props.theme === 'dark' ? theme.colors.background.dark : theme.colors.background.light};
    color: ${props => props.theme === 'dark' ? theme.colors.text.dark : theme.colors.text.light};
    transition: background-color 0.3s ease, color 0.3s ease;
  }

  h1, h2, h3, h4, h5, h6 {
    font-family: ${theme.fonts.heading};
    font-weight: 600;
  }

  a {
    color: var(--color-primary);
    text-decoration: none;
    transition: color 0.2s ease;
    
    &:hover {
      color: ${props => props.theme === 'dark' ? '#60A5FA' : '#2563EB'};
    }
  }

  button {
    font-family: var(--font-family);
    cursor: pointer;
  }

  .card {
    background-color: ${props => props.theme === 'dark' ? theme.colors.card.dark : theme.colors.card.light};
    border-radius: var(--border-radius);
    box-shadow: ${theme.shadows.md};
    transition: box-shadow 0.3s ease, transform 0.3s ease;
    
    &:hover {
      box-shadow: ${theme.shadows.lg};
    }
  }

  .btn-primary {
    background-color: var(--color-primary);
    color: var(--color-white);
    border: none;
    border-radius: var(--border-radius);
    padding: 0.5rem 1rem;
    font-weight: 500;
    transition: background-color 0.2s ease;
    
    &:hover {
      background-color: ${props => props.theme === 'dark' ? '#60A5FA' : '#2563EB'};
    }
    
    &:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }
  }

  .btn-secondary {
    background-color: transparent;
    color: var(--color-primary);
    border: 1px solid var(--color-primary);
    border-radius: var(--border-radius);
    padding: 0.5rem 1rem;
    font-weight: 500;
    transition: background-color 0.2s ease, color 0.2s ease;
    
    &:hover {
      background-color: var(--color-primary);
      color: var(--color-white);
    }
    
    &:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }
  }

  .input-field {
    width: 100%;
    padding: 0.75rem 1rem;
    border: 1px solid ${props => props.theme === 'dark' ? theme.colors.border.dark : theme.colors.border.light};
    border-radius: var(--border-radius);
    background-color: ${props => props.theme === 'dark' ? '#374151' : '#FFFFFF'};
    color: ${props => props.theme === 'dark' ? theme.colors.text.dark : theme.colors.text.light};
    transition: border-color 0.2s ease;
    
    &:focus {
      outline: none;
      border-color: var(--color-primary);
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.3);
    }
  }
`;

export default GlobalStyles;