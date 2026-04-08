import cors from 'cors'
import express from 'express'
import { getConfig } from './lib/config.js'
import { buildOpenApiDocument } from './openapi.js'
import { renderMapViewController } from './controllers/mapViewController.js'
import { searchPlaceRouter } from './routes/maps.js'
import { errorHandler } from './middleware/errorHandler.js'
import { notFound } from './middleware/notFound.js'
import { createRateLimiter } from './middleware/rateLimiter.js'

export function buildApp() {
  const config = getConfig()
  const app = express()

  app.use(express.json())
  app.use(
    cors({
      origin: config.allowedOrigin,
      methods: ['GET', 'POST'],
    })
  )
  app.use(createRateLimiter())

  app.get('/health', (req, res) => {
    return res.json({ status: 'ok' })
  })
  app.get('/openapi.json', (req, res) => {
    return res.json(buildOpenApiDocument())
  })
  app.get('/map-view', renderMapViewController)
  app.use('/api', searchPlaceRouter)
  app.use(notFound)
  app.use(errorHandler)

  return app
}
