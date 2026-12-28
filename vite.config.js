import fs from 'fs'
import path from 'path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function getCertbotHttpsConfig() {
  const candidates = [
    'C:\\Certbot\\live\\mediccon-service-portal',
    'C:\\Certbot\\live\\mediccon-lis'
  ]
  for (const dir of candidates) {
    const keyPath = path.join(dir, 'privkey.pem')
    const certPath = path.join(dir, 'fullchain.pem')
    if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
      return { key: fs.readFileSync(keyPath), cert: fs.readFileSync(certPath) }
    }
  }
  return undefined
}

export default defineConfig({
  base: process.env.GITHUB_PAGES === 'true' ? '/serviceportal-/' : '/',
  plugins: [react(), tailwindcss()],
  server: {
    https: getCertbotHttpsConfig()
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 1000,
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/leaflet')) return 'maps';
          if (id.includes('node_modules/xlsx')) return 'excel';
          if (id.includes('node_modules/framer-motion')) return 'motion';
          if (id.includes('node_modules/react') || id.includes('node_modules/lucide-react')) return 'vendor';
          if (id.includes('src/data/customers.json')) return 'customers-data';
        }
      }
    }
  }
})