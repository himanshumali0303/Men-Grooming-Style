import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const BEARD_ASSET_SCRIPT = fileURLToPath(
  new URL('./scripts/generate-beard-assets.mjs', import.meta.url),
)
const BEARD_ASSET_DIR = fileURLToPath(
  new URL('./public/assest/Beards', import.meta.url),
)

function runBeardAssetGenerator() {
  execFileSync(process.execPath, [BEARD_ASSET_SCRIPT], { stdio: 'inherit' })
}

function beardAssetPlugin() {
  let refreshTimer

  return {
    name: 'stylemylook-beard-assets',
    buildStart() {
      runBeardAssetGenerator()
    },
    configureServer(server) {
      runBeardAssetGenerator()
      server.watcher.add(BEARD_ASSET_DIR)

      const refresh = (file) => {
        if (!file.toLowerCase().includes('beards')) return
        clearTimeout(refreshTimer)
        refreshTimer = setTimeout(() => {
          try {
            runBeardAssetGenerator()
            server.ws.send({ type: 'full-reload' })
          } catch (error) {
            server.config.logger.error(`Beard asset scan failed: ${error.message}`)
          }
        }, 250)
      }

      server.watcher.on('add', refresh)
      server.watcher.on('unlink', refresh)
      server.watcher.on('addDir', refresh)
      server.watcher.on('unlinkDir', refresh)
    },
  }
}

export default defineConfig({
  plugins: [react(), beardAssetPlugin()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5173/',
        changeOrigin: true,
      },
    },
  },
})
