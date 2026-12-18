import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import path from 'node:path'

export default defineConfig({
  /* Relative asset paths: the built site works wherever it's served from
     (nicksle.github.io/portfolio-v4/, a custom domain, the Claude preview) */
  base: './',
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
})
