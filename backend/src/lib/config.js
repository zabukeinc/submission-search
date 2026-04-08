export function getConfig() {
  return {
    port: Number(process.env.PORT || 8000),
    allowedOrigin: process.env.ALLOWED_ORIGIN || 'http://localhost:3000',
    publicBaseUrl: process.env.PUBLIC_BASE_URL || 'http://localhost:8000',
    googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY || '',
    placesLanguage: process.env.GOOGLE_PLACES_LANGUAGE || 'en',
    timeoutMs: Number(process.env.REQUEST_TIMEOUT_MS || 10000),
    rateLimitMax: Number(process.env.RATE_LIMIT_MAX || 10),
    rateLimitWindowMinutes: Number(process.env.RATE_LIMIT_WINDOW_MINUTES || 1),
  }
}
