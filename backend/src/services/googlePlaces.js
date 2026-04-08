import { getConfig } from '../lib/config.js'
import { fetchJson } from '../lib/http.js'

const PLACES_URL = 'https://maps.googleapis.com/maps/api/place/textsearch/json'

function buildMapsLink(lat, lng, placeId) {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}&query_place_id=${placeId}`
}

function buildDirectionsLink(lat, lng) {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
}

function buildStaticMapUrl(lat, lng, apiKey) {
  const params = new URLSearchParams({
    center: `${lat},${lng}`,
    zoom: '15',
    size: '600x320',
    markers: `color:red|${lat},${lng}`,
    key: apiKey,
  })

  return `https://maps.googleapis.com/maps/api/staticmap?${params}`
}

function buildEmbeddedMapPageUrl(place, baseUrl) {
  const params = new URLSearchParams({
    name: place.placeName,
    address: place.address,
    lat: String(place.lat),
    lng: String(place.lng),
    maps: place.mapsLink,
    directions: place.directionsLink,
    image: place.staticMapUrl,
  })

  return `${baseUrl.replace(/\/$/, '')}/map-view?${params}`
}

function normalizePlace(place, apiKey, baseUrl) {
  const lat = place.geometry.location.lat
  const lng = place.geometry.location.lng
  const normalizedPlace = {
    placeName: place.name,
    address: place.formatted_address,
    lat,
    lng,
    placeId: place.place_id,
    mapsLink: buildMapsLink(lat, lng, place.place_id),
    directionsLink: buildDirectionsLink(lat, lng),
    staticMapUrl: buildStaticMapUrl(lat, lng, apiKey),
  }

  return {
    ...normalizedPlace,
    embeddedMapPageUrl: buildEmbeddedMapPageUrl(normalizedPlace, baseUrl),
  }
}

function buildDisplay(place) {
  return {
    title: place.placeName,
    summary: `I found ${place.placeName} at ${place.address}. Open the embedded map page to view the map directly, or use the directions link.`,
    markdown: `**${place.placeName}**\n\n${place.address}\n\n[Open Embedded Map](${place.embeddedMapPageUrl})\n\n![Map of ${place.placeName}](${place.staticMapUrl})\n\n[Open in Google Maps](${place.mapsLink}) | [Get Directions](${place.directionsLink})`,
  }
}

function buildClarificationDisplay(query, location) {
  const area = location ? ` around ${location}` : ''
  return {
    title: 'Need a more specific location',
    summary: `I could not find a confident result for ${query}${area}. Please provide a more specific city, neighborhood, landmark, or venue name.`,
    markdown: `I could not find a confident result for **${query}**${area ? ` around **${location}**` : ''}. Please provide a more specific city, neighborhood, landmark, or venue name.`,
  }
}

export async function searchPlaces({ query, location = '', limit = 3 }) {
  const config = getConfig()
  const searchQuery = location ? `${query} ${location}` : query
  const params = new URLSearchParams({
    query: searchQuery,
    key: config.googleMapsApiKey,
    language: config.placesLanguage,
  })

  const data = await fetchJson(`${PLACES_URL}?${params}`, {}, config.timeoutMs)
  const rawResults = Array.isArray(data.results) ? data.results.slice(0, limit) : []

  if (data.status !== 'OK' || rawResults.length === 0) {
    return {
      query,
      resolvedLocation: location,
      candidates: [],
      selected: null,
      needsClarification: true,
      links: {
        googleMaps: null,
        directions: null,
      },
      directions: {
        destination: null,
      },
      display: buildClarificationDisplay(query, location),
      answer_markdown: buildClarificationDisplay(query, location).markdown,
    }
  }

  const candidates = rawResults.map((place) =>
    normalizePlace(place, config.googleMapsApiKey, config.publicBaseUrl)
  )
  const selected = candidates[0]
  const display = buildDisplay(selected)

  return {
    query,
    resolvedLocation: location,
    candidates,
    selected,
    needsClarification: false,
    links: {
      googleMaps: selected.mapsLink,
      directions: selected.directionsLink,
      embeddedMapPage: selected.embeddedMapPageUrl,
    },
    directions: {
      destination: {
        lat: selected.lat,
        lng: selected.lng,
      },
    },
    display,
    answer_markdown: display.markdown,
  }
}
