# Architecture

1. A user asks a location-related question in Open WebUI.
2. The local Ollama model decides whether the backend tool is needed.
3. Open WebUI registers the backend through its OpenAPI tool server integration and calls the backend instead of contacting Google Maps directly.
4. The Express app exposes `/openapi.json` for tool registration, parses JSON, applies CORS and rate limiting middleware, validates the request, and then forwards the request to the maps controller.
5. The backend returns normalized place results, map links, directions links, an embedded map page URL, and embedded static map markdown for tool rendering.

## Boundaries

- Open WebUI handles chat and presentation.
- In this Open WebUI build, OpenAPI tool output is surfaced in the `Source` / tool panel rather than being fully inlined into the assistant bubble.
- The backend provides a dedicated `/map-view` page so the user can still open a directly rendered embedded map in the browser.
- Ollama handles model inference locally.
- The backend handles OpenAPI exposure, routing, validation, Google Maps access, and response shaping.
- Secrets stay server-side and never enter the frontend bundle.

## Security Notes

- The Google Maps API key is read only from backend environment variables.
- Open WebUI calls the backend and does not need direct Google Maps credentials.
- Express middleware handles CORS restrictions, rate limiting, validation, not-found handling, and error responses.
