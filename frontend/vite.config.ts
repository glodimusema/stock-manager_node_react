import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Polyfill Node.js crypto for Vite (remplace la méthode hash incompatible)
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const crypto = require('crypto');

if (!crypto.hash) {
  crypto.hash = function () {
    // fallback pour éviter l’erreur
    return {
      update: () => this,
      digest: () => Buffer.from([]),
    };
  };
}

export default defineConfig({
  plugins: [react()],
});
