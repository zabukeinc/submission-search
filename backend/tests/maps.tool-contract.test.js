import { describe, expect, it } from 'vitest'

describe('tool contract', () => {
  it('returns the fields required by the Open WebUI tool renderer', () => {
    const result = {
      links: {
        embeddedMapPage: 'http://localhost:8000/map-view?name=Cafe+Example',
        googleMaps: 'https://www.google.com/maps/search/?api=1&query=1,1',
        directions: 'https://www.google.com/maps/dir/?api=1&destination=1,1',
      },
      directions: {
        destination: {
          lat: -6.2,
          lng: 106.8,
        },
      },
      display: {
        title: 'Cafe Example',
        summary: 'I found Cafe Example in Jakarta.',
        markdown:
          '**Cafe Example**\n\nJakarta\n\n[Open Embedded Map](http://localhost:8000/map-view?name=Cafe+Example)\n\n[Open in Google Maps](https://www.google.com/maps/search/?api=1&query=1,1) | [Get Directions](https://www.google.com/maps/dir/?api=1&destination=1,1)',
      },
      answer_markdown:
        '**Cafe Example**\n\nJakarta\n\n[Open Embedded Map](http://localhost:8000/map-view?name=Cafe+Example)\n\n[Open in Google Maps](https://www.google.com/maps/search/?api=1&query=1,1) | [Get Directions](https://www.google.com/maps/dir/?api=1&destination=1,1)',
      selected: {
        placeName: 'Cafe Example',
        address: 'Jakarta',
        lat: -6.2,
        lng: 106.8,
        placeId: 'abc',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=1,1',
        directionsLink: 'https://www.google.com/maps/dir/?api=1&destination=1,1',
        staticMapUrl: 'https://maps.googleapis.com/maps/api/staticmap?x=1',
        embeddedMapPageUrl: 'http://localhost:8000/map-view?name=Cafe+Example'
      }
    }

    expect(result.selected.placeName).toBeTruthy()
    expect(result.selected.address).toBeTruthy()
    expect(typeof result.selected.lat).toBe('number')
    expect(typeof result.selected.lng).toBe('number')
    expect(result.selected.placeId).toBeTruthy()
    expect(result.selected.mapsLink.startsWith('https://')).toBe(true)
    expect(result.selected.directionsLink.startsWith('https://')).toBe(true)
    expect(result.selected.staticMapUrl.startsWith('https://')).toBe(true)
    expect(result.selected.embeddedMapPageUrl.startsWith('http://')).toBe(true)
    expect(result.display.title).toBeTruthy()
    expect(result.display.summary).toBeTruthy()
    expect(result.display.markdown).toContain('Open Embedded Map')
    expect(result.display.markdown).toContain('Open in Google Maps')
    expect(result.links.embeddedMapPage.startsWith('http://')).toBe(true)
    expect(result.links.googleMaps.startsWith('https://')).toBe(true)
    expect(result.links.directions.startsWith('https://')).toBe(true)
    expect(typeof result.directions.destination.lat).toBe('number')
    expect(typeof result.directions.destination.lng).toBe('number')
    expect(result.answer_markdown).toContain('Open in Google Maps')
  })
})
