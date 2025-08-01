import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Point d'entrée React 18+ avec createRoot
const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Element #root introuvable dans le DOM');
}

const root = ReactDOM.createRoot(rootElement);

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
