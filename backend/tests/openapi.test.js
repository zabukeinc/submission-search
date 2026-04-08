import { describe, expect, it } from 'vitest'
import { buildOpenApiDocument } from '../src/openapi.js'

describe('openapi document', () => {
  it('describes the search-place endpoint for tool server registration', () => {
    const document = buildOpenApiDocument()

    expect(document.openapi).toBe('3.0.3')
    expect(document.paths['/api/search-place'].post.operationId).toBe('searchPlace')
    expect(document.paths['/health'].get.operationId).toBe('healthCheck')
    expect(document.paths['/map-view'].get.operationId).toBe('embeddedMapView')
    expect(
      document.paths['/api/search-place'].post.responses[200].content['application/json'].schema.properties.links
        .properties.embeddedMapPage.description
    ).toContain('embedded')
  })
})
