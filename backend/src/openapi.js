export function buildOpenApiDocument() {
  return {
    openapi: '3.0.3',
    info: {
      title: 'HeyPico Maps Tool Server',
      version: '1.0.0',
      description:
        'OpenAPI-compatible tool server for place search, embedded map page URLs, and Google Maps links.',
    },
    servers: [
      {
        url: 'http://localhost:8000',
      },
    ],
    paths: {
      '/api/search-place': {
        post: {
          operationId: 'searchPlace',
          summary: 'Search for a place and return map-ready result data',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['query'],
                  properties: {
                    query: {
                      type: 'string',
                      description: 'The place or category to search for',
                    },
                    location: {
                      type: 'string',
                      description: 'Optional city, district, or area',
                    },
                    limit: {
                      type: 'integer',
                      minimum: 1,
                      maximum: 5,
                      default: 3,
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description:
                'Successful place search result. Prefer using answer_markdown verbatim as the assistant response.',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['needsClarification', 'answer_markdown'],
                    properties: {
                      needsClarification: { type: 'boolean' },
                      answer_markdown: {
                        type: 'string',
                        description:
                          'Preferred final assistant response. Output this markdown verbatim when present. Do not summarize or reformat it.',
                      },
                      display: {
                        $ref: '#/components/schemas/DisplayResult',
                      },
                      links: {
                        type: 'object',
                        properties: {
                          embeddedMapPage: {
                            type: 'string',
                            description:
                              'A backend-hosted page that renders the selected place in an embedded browser map view.',
                          },
                        },
                      }
                    },
                  },
                  examples: {
                    successfulMapAnswer: {
                      summary: 'Map-ready assistant answer',
                      value: {
                        needsClarification: false,
                        answer_markdown:
                          '**Artisan Coffee**\n\nJl. Panjang No.97, South Jakarta, Indonesia\n\n[Open Embedded Map](http://localhost:8000/map-view?...)\n\n![Map of Artisan Coffee](https://maps.googleapis.com/maps/api/staticmap?...)\n\n[Open in Google Maps](https://www.google.com/maps/search/?api=1&query=-6.261,106.811&query_place_id=abc) | [Get Directions](https://www.google.com/maps/dir/?api=1&destination=-6.261,106.811)',
                        display: {
                          title: 'Artisan Coffee',
                          summary:
                            'I found Artisan Coffee at Jl. Panjang No.97, South Jakarta, Indonesia. Open the embedded map page to view the map directly, or use the directions link.',
                          markdown:
                            '**Artisan Coffee**\n\nJl. Panjang No.97, South Jakarta, Indonesia\n\n[Open Embedded Map](http://localhost:8000/map-view?...)\n\n![Map of Artisan Coffee](https://maps.googleapis.com/maps/api/staticmap?...)\n\n[Open in Google Maps](https://www.google.com/maps/search/?api=1&query=-6.261,106.811&query_place_id=abc) | [Get Directions](https://www.google.com/maps/dir/?api=1&destination=-6.261,106.811)'
                        },
                        links: {
                          embeddedMapPage: 'http://localhost:8000/map-view?...',
                        }
                      },
                    },
                  },
                },
              },
            },
            400: {
              description: 'Invalid request body',
            },
            404: {
              description: 'No places found',
            },
          },
        },
      },
      '/health': {
        get: {
          operationId: 'healthCheck',
          summary: 'Health check endpoint',
          responses: {
            200: {
              description: 'Backend is healthy',
            },
          },
        },
      },
      '/map-view': {
        get: {
          operationId: 'embeddedMapView',
          summary: 'Render a standalone embedded map page for a selected place',
          parameters: [
            { in: 'query', name: 'name', required: true, schema: { type: 'string' } },
            { in: 'query', name: 'address', required: true, schema: { type: 'string' } },
            { in: 'query', name: 'lat', required: true, schema: { type: 'number' } },
            { in: 'query', name: 'lng', required: true, schema: { type: 'number' } },
            { in: 'query', name: 'maps', required: true, schema: { type: 'string' } },
            { in: 'query', name: 'directions', required: true, schema: { type: 'string' } },
            { in: 'query', name: 'image', required: false, schema: { type: 'string' } },
          ],
          responses: {
            200: {
              description: 'HTML page with an embedded map, map link, and directions link',
            },
          },
        },
      },
    },
    components: {
      schemas: {
        DisplayResult: {
          type: 'object',
          description:
            'Secondary display helper. Prefer answer_markdown first. The markdown includes an embedded static map and navigation links.',
          properties: {
            title: { type: 'string' },
            summary: { type: 'string' },
            markdown: {
              type: 'string',
              description:
                'Markdown-formatted map card with image and clickable links. Prefer rendering or paraphrasing this instead of returning raw tool output.',
            },
          },
        },
      },
    },
  }
}
