import { beforeEach, describe, expect, it, vi } from 'vitest'
import { buildApp } from '../src/app.js'
import { renderMapViewController } from '../src/controllers/mapViewController.js'
import { searchPlaceController } from '../src/controllers/mapsController.js'
import { notFound } from '../src/middleware/notFound.js'
import { validateSearchPlaceRequest } from '../src/validators/mapsRequest.js'

vi.mock('../src/services/googlePlaces.js', () => ({
  searchPlaces: vi.fn(async ({ query, location = '', limit = 3 }) => ({
    query,
    resolvedLocation: location,
    candidates: [
      {
        placeName: 'Ramen House',
        address: 'Jakarta',
        lat: -6.2,
        lng: 106.8,
        placeId: 'abc',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=-6.2,106.8&query_place_id=abc',
        directionsLink: 'https://www.google.com/maps/dir/?api=1&destination=-6.2,106.8',
        staticMapUrl: 'https://maps.googleapis.com/maps/api/staticmap?x=1',
        embeddedMapPageUrl: 'http://localhost:8000/map-view?name=Ramen+House'
      }
    ].slice(0, limit),
    selected:
      query === 'missing'
        ? null
        : {
            placeName: 'Ramen House',
            address: 'Jakarta',
            lat: -6.2,
            lng: 106.8,
            placeId: 'abc',
            mapsLink: 'https://www.google.com/maps/search/?api=1&query=-6.2,106.8&query_place_id=abc',
            directionsLink: 'https://www.google.com/maps/dir/?api=1&destination=-6.2,106.8',
            staticMapUrl: 'https://maps.googleapis.com/maps/api/staticmap?x=1',
            embeddedMapPageUrl: 'http://localhost:8000/map-view?name=Ramen+House'
          },
    needsClarification: query === 'missing',
    links: {
      embeddedMapPage: 'http://localhost:8000/map-view?name=Ramen+House',
      googleMaps: 'https://www.google.com/maps/search/?api=1&query=-6.2,106.8&query_place_id=abc',
      directions: 'https://www.google.com/maps/dir/?api=1&destination=-6.2,106.8',
    },
    directions: {
      destination: {
        lat: -6.2,
        lng: 106.8,
      },
    },
    display: {
      title: 'Ramen House',
      summary: 'I found Ramen House in Jakarta. Open the embedded map page to view the map directly, or use the directions link.',
      markdown: '**Ramen House**\n\nJakarta\n\n[Open Embedded Map](http://localhost:8000/map-view?name=Ramen+House)\n\n![Map of Ramen House](https://maps.googleapis.com/maps/api/staticmap?x=1)\n\n[Open in Google Maps](https://www.google.com/maps/search/?api=1&query=-6.2,106.8&query_place_id=abc) | [Get Directions](https://www.google.com/maps/dir/?api=1&destination=-6.2,106.8)',
    },
    answer_markdown: '**Ramen House**\n\nJakarta\n\n[Open Embedded Map](http://localhost:8000/map-view?name=Ramen+House)\n\n![Map of Ramen House](https://maps.googleapis.com/maps/api/staticmap?x=1)\n\n[Open in Google Maps](https://www.google.com/maps/search/?api=1&query=-6.2,106.8&query_place_id=abc) | [Get Directions](https://www.google.com/maps/dir/?api=1&destination=-6.2,106.8)'
  }))
}))

function createResponse() {
  return {
    statusCode: 200,
    body: null,
    headers: {},
    headersSent: false,
    status(code) {
      this.statusCode = code
      return this
    },
    json(payload) {
      this.body = payload
      this.headersSent = true
      this.headers['content-type'] = 'application/json'
      return this
    },
    type(value) {
      this.headers['content-type'] = value
      return this
    },
    send(payload) {
      this.body = payload
      this.headersSent = true
      return this
    },
  }
}

describe('maps route', () => {
  beforeEach(() => {
    process.env.NODE_ENV = 'test'
  })

  it('returns 400 when query is missing', async () => {
    const req = { body: {} }
    const res = createResponse()
    const next = vi.fn()

    validateSearchPlaceRequest(req, res, next)

    expect(res.statusCode).toBe(400)
    expect(res.body.error).toBe('Invalid request body')
    expect(next).not.toHaveBeenCalled()
  })

  it('returns 400 when query is empty', async () => {
    const req = { body: { query: '' } }
    const res = createResponse()
    const next = vi.fn()

    validateSearchPlaceRequest(req, res, next)

    expect(res.statusCode).toBe(400)
    expect(next).not.toHaveBeenCalled()
  })

  it('returns 400 when limit is out of range', async () => {
    const req = { body: { query: 'ramen', limit: 10 } }
    const res = createResponse()
    const next = vi.fn()

    validateSearchPlaceRequest(req, res, next)

    expect(res.statusCode).toBe(400)
    expect(next).not.toHaveBeenCalled()
  })

  it('returns normalized search results for valid input', async () => {
    const req = { body: { query: 'ramen', location: 'Jakarta' } }
    const res = createResponse()
    const next = vi.fn()

    await searchPlaceController(req, res, next)

    expect(res.statusCode).toBe(200)
    expect(res.headers['content-type']).toContain('application/json')
    expect(res.body.selected.placeName).toBe('Ramen House')
    expect(res.body.links.embeddedMapPage).toContain('/map-view?')
    expect(next).not.toHaveBeenCalled()
  })

  it('returns 404 when no place was selected', async () => {
    const req = { body: { query: 'missing' } }
    const res = createResponse()
    const next = vi.fn()

    await searchPlaceController(req, res, next)

    expect(res.statusCode).toBe(404)
    expect(res.body.error).toBe('No places found')
    expect(next).not.toHaveBeenCalled()
  })

  it('returns 404 for unknown routes', async () => {
    const app = buildApp()
    const req = {}
    const res = createResponse()

    notFound(req, res)

    expect(typeof app.use).toBe('function')
    expect(res.statusCode).toBe(404)
    expect(res.body.error).toBe('Route not found')
  })

  it('renders a standalone embedded map page', async () => {
    const req = {
      query: {
        name: 'Ramen House',
        address: 'Jakarta',
        lat: '-6.2',
        lng: '106.8',
        maps: 'https://www.google.com/maps/search/?api=1&query=-6.2,106.8',
        directions: 'https://www.google.com/maps/dir/?api=1&destination=-6.2,106.8',
        image: 'https://maps.googleapis.com/maps/api/staticmap?x=1',
      },
    }
    const res = createResponse()

    renderMapViewController(req, res)

    expect(res.statusCode).toBe(200)
    expect(res.headers['content-type']).toBe('html')
    expect(res.body).toContain('<iframe')
    expect(res.body).toContain('Get Directions')
    expect(res.body).toContain('Open in Google Maps')
  })
})
