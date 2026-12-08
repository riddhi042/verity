import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';
import './empty-states.css';
import './registry.css';
import './governance.css';
import './overview.css';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
