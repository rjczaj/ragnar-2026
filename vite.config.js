import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/ragnar-2026/',
  define: {
    'import.meta.env.VITE_SHEETDB_URL': JSON.stringify('https://sheetdb.io/api/v1/https://sheetdb.io/api/v1/za5zkj0si1if7'),
  },
});