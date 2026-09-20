import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { initServiceWorker } from './sw/register';
import './index.css';

initServiceWorker();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
