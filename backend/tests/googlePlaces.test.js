import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getConfig } from '../src/lib/config.js'
import { searchPlaces } from '../src/services/googlePlaces.js'

const ENV_KEYS = [
  'PORT',
  'ALLOWED_ORIGIN',
  'PUBLIC_BASE_URL',
  'GOOGLE_MAPS_API_KEY',
  'GOOGLE_PLACES_LANGUAGE',
  'REQUEST_TIMEOUT_MS',
  'RATE_LIMIT_MAX',
  'RATE_LIMIT_WINDOW_MINUTES'
]

const ORIGINAL_ENV = Object.fromEntries(
  ENV_KEYS.map((key) => [key, process.env[key]])
)

function restoreEnv() {
  for (const key of ENV_KEYS) {
    if (ORIGINAL_ENV[key] === undefined) {
      delete process.env[key]
    } else {
      process.env[key] = ORIGINAL_ENV[key]
    }
  }
}

describe('config', () => {
  afterEach(() => {
    restoreEnv()
  })

  it('reads required backend configuration', () => {
    process.env.GOOGLE_MAPS_API_KEY = 'test-key'

    const config = getConfig()

    expect(config.googleMapsApiKey).toBe('test-key')
    expect(config.timeoutMs).toBeTypeOf('number')
    expect(config.rateLimitMax).toBeTypeOf('number')
  })
})

describe('searchPlaces', () => {
  beforeEach(() => {
    restoreEnv()
    process.env.GOOGLE_MAPS_API_KEY = 'test-key'
    global.fetch = vi.fn()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    restoreEnv()
  })

  it('returns normalized candidates and a selected result', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        status: 'OK',
        results: [
          {
            name: 'Ramen House',
            formatted_address: 'Jakarta',
            place_id: 'abc',
            geometry: { location: { lat: -6.2, lng: 106.8 } }
          }
        ]
      })
    })

    const result = await searchPlaces({ query: 'ramen', location: 'Jakarta' })

    expect(global.fetch).toHaveBeenCalledTimes(1)
    expect(result.selected.placeName).toBe('Ramen House')
    expect(result.selected.address).toBe('Jakarta')
    expect(result.selected.mapsLink).toContain('google.com/maps/search')
    expect(result.selected.directionsLink).toContain('google.com/maps/dir')
    expect(result.selected.staticMapUrl).toContain('maps.googleapis.com/maps/api/staticmap')
    expect(result.selected.embeddedMapPageUrl).toContain('http://localhost:8000/map-view?')
    expect(result.candidates).toHaveLength(1)
    expect(result.needsClarification).toBe(false)
    expect(result.links.googleMaps).toBe(result.selected.mapsLink)
    expect(result.links.directions).toBe(result.selected.directionsLink)
    expect(result.links.embeddedMapPage).toBe(result.selected.embeddedMapPageUrl)
    expect(result.directions.destination.lat).toBe(-6.2)
    expect(result.directions.destination.lng).toBe(106.8)
    expect(result.display.title).toBe('Ramen House')
    expect(result.display.markdown).toContain('Open Embedded Map')
    expect(result.display.markdown).toContain('Open in Google Maps')
    expect(result.display.markdown).toContain('Get Directions')
    expect(result.display.markdown).toContain('![Map of Ramen House]')
    expect(result.answer_markdown).toBe(result.display.markdown)
  })

  it('returns clarification when no candidate exists', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ status: 'ZERO_RESULTS', results: [] })
    })

    const result = await searchPlaces({ query: 'ramen', location: 'Nowhere' })

    expect(result.selected).toBeNull()
    expect(result.candidates).toEqual([])
    expect(result.needsClarification).toBe(true)
    expect(result.display.summary).toContain('more specific')
    expect(result.links.googleMaps).toBeNull()
    expect(result.links.directions).toBeNull()
    expect(result.answer_markdown).toContain('Please provide a more specific')
  })

  it('includes the query and location in the Google Places request', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        status: 'OK',
        results: [
          {
            name: 'Cafe Example',
            formatted_address: 'Bandung',
            place_id: 'xyz',
            geometry: { location: { lat: -6.9, lng: 107.6 } },
          },
        ],
      }),
    })

    await searchPlaces({ query: 'coffee shop', location: 'Bandung' })

    const [calledUrl] = global.fetch.mock.calls[0]
    expect(calledUrl).toContain('coffee+shop+Bandung')
  })
})
