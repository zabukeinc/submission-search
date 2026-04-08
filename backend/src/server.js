import dotenv from 'dotenv'
import { buildApp } from './app.js'
import { getConfig } from './lib/config.js'

dotenv.config()

export function startServer() {
  const app = buildApp()
  const config = getConfig()

  return app.listen(config.port, '0.0.0.0', () => {
    console.log(`Server listening on ${config.port}`)
  })
}

if (process.env.NODE_ENV !== 'test') {
  startServer()
}
