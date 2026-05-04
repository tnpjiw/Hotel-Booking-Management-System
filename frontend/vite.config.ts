import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const devServerPort = Number(env.PORT || 5173)

  return {
    plugins: [react(), tailwindcss()],
    server: {
      host: true,
      port: Number.isFinite(devServerPort) && devServerPort > 0 ? devServerPort : 5173,
      watch: {
        usePolling: true,
      },
    },
  }
})
