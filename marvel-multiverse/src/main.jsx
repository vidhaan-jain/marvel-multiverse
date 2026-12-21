import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { applyMode, getMode } from './lib/colourMode.js';
import './codex.css';

applyMode(getMode()); // light (paper) or dark (candlelit), see src/lib/colourMode.js

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
