import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  plugins: [vue()],
  resolve: {
    alias: { 'base-vui-core': fileURLToPath(new URL('../src/index.ts', import.meta.url)) },
  },
  server: { port: 6180, strictPort: true },
})
