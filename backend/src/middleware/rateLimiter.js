import rateLimit from 'express-rate-limit'
import { getConfig } from '../lib/config.js'

export function createRateLimiter() {
  const config = getConfig()

  return rateLimit({
    windowMs: config.rateLimitWindowMinutes * 60 * 1000,
    max: config.rateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: 'Rate limit exceeded. Try again later.',
    },
  })
}
