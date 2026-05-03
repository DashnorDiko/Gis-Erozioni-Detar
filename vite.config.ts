import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { handleApiRequest } from './src/api/handler'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'geocoast-api-routes',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (handleApiRequest(req, res)) {
            return
          }

          next()
        })
      },
      configurePreviewServer(server) {
        server.middlewares.use((req, res, next) => {
          if (handleApiRequest(req, res)) {
            return
          }

          next()
        })
      },
    },
  ],
})
