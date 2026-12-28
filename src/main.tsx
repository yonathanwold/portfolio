import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/portfolio.css';
import App from './App';

// For anyone who opens the console
console.info('You looked. Click the page, then type "scan".');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
