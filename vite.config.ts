import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': '/src',
      '@/components': '/src/components',
      '@/hooks': '/src/hooks',
      '@/services': '/src/services',
      '@/types': '/src/types',
      '@/utils': '/src/utils',
    },
  },
  server: {
    port: 3011,
    open: true,
    hmr: {
      overlay: true, // Mßostra erros sobrepostos no navegador
      port: 3011,
    },
    watch: {
      usePolling: false, // Use polling apenas se necessário (para alguns sistemas de arquivos)
      ignored: ['**/node_modules/**', '**/dist/**'],
    },
  },
})

