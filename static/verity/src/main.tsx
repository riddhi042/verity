import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';
import './empty-states.css';
import './registry.css';
import './governance.css';
import './overview.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import './theme.css';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
