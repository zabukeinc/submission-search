## Requirement Mapping

- `Local LLM`: fulfilled by Ollama running locally
- `Input from app`: fulfilled by Open WebUI
- `Backend API in Python or JavaScript`: fulfilled by Express / JavaScript
- `Google Maps map output`: fulfilled by:
  - static map in the tool result
  - standalone embedded map page at `/map-view`
- `Directions`: fulfilled by Google Maps directions links

## Architecture

1. The user sends a place-related prompt in Open WebUI.
2. Open WebUI calls the backend through its OpenAPI tool server integration.
3. The Express backend searches Google Places.
4. The backend normalizes the result and returns:
   - selected place data
   - Google Maps link
   - directions link
   - static map image URL
   - standalone embedded map page URL
5. The user can open the embedded map page directly in the browser.

More detail is in [`docs/architecture.md`](/docs/architecture.md) and [`docs/assumptions.md`](/docs/assumptions.md).

## Project Structure

- `backend/`: Express API, routes, controllers, Google Places service, tests
- `backend/src/openapi.js`: OpenAPI schema for Open WebUI tool registration
- `backend/src/controllers/mapViewController.js`: standalone embedded map page
- `docker-compose.yml`: backend + Open WebUI local stack
- `docs/`: supporting notes and assumptions
- `openwebui/`: prompt and legacy tool references

## Prerequisites

Install these first:

- Docker and Docker Compose
- Ollama running locally on your machine
- at least one Ollama model
- a Google Cloud project with a Maps API key

Recommended Ollama model:

- `llama3.1:8b`

Example install:

```sh
ollama pull llama3.1:8b
```

## Google Cloud Setup

Create a Google Cloud project and API key with free-tier credits.

Enable these APIs:

- Places API
- Maps Static API

Recommended API key setup for this backend:

- `Application restrictions`: `IP addresses` or `None` during testing
- `API restrictions`: restrict to:
  - `Places API`
  - `Maps Static API`

Important:

- Do not use `HTTP referrer` restriction for this backend key.
- This backend calls Google server-to-server, so browser-style referrer restrictions will cause `REQUEST_DENIED`.

## Environment Setup

Copy the backend env file:

```sh
cp backend/.env.example backend/.env
```

Update [`backend/.env`](/backend/.env):

```env
PORT=8000
ALLOWED_ORIGIN=http://localhost:3000
PUBLIC_BASE_URL=http://localhost:8000
GOOGLE_MAPS_API_KEY=your_real_key_here
GOOGLE_PLACES_LANGUAGE=en
REQUEST_TIMEOUT_MS=10000
RATE_LIMIT_MAX=10
RATE_LIMIT_WINDOW_MINUTES=1
```

What each value does:

- `PORT`: backend port
- `ALLOWED_ORIGIN`: CORS origin for Open WebUI
- `PUBLIC_BASE_URL`: public backend base URL used to generate `/map-view` links
- `GOOGLE_MAPS_API_KEY`: backend-only Google Maps key
- `GOOGLE_PLACES_LANGUAGE`: preferred language for Places results
- `REQUEST_TIMEOUT_MS`: backend timeout for Google API calls
- `RATE_LIMIT_MAX`: requests allowed per window
- `RATE_LIMIT_WINDOW_MINUTES`: rate-limit window size

## Ollama Setup

Make sure Ollama is already running on your host machine.

Verify:

```sh
ollama list
```

If you want to test the model directly:

```sh
ollama run llama3.1:8b
```

If Open WebUI is running in Docker, it will reach Ollama through:

```text
http://host.docker.internal:11434
```

## Start The Project

Start backend + Open WebUI:

```sh
docker compose up -d --build
```

Open these in the browser:

- Open WebUI: [http://localhost:3000](http://localhost:3000)
- Backend health: [http://localhost:8000/health](http://localhost:8000/health)
- OpenAPI schema: [http://localhost:8000/openapi.json](http://localhost:8000/openapi.json)

## Register The Tool Server In Open WebUI

This Open WebUI build uses OpenAPI tool servers, not pasted Python tools.

In Open WebUI:

1. Open `Settings`
2. Open `Integrations`
3. Open `Manage Tool Servers`
4. Click `+`
5. Add the backend as an `OpenAPI` connection

Recommended values:

- `Name`: `HeyPico Maps`
- `URL`: `http://localhost:8000/openapi.json`

If your Open WebUI expects a base URL instead of the schema URL, use:

```text
http://localhost:8000
```

and set the schema path to:

```text
/openapi.json
```

After saving, Open WebUI should discover:

- `searchPlace`

## Open WebUI Prompt Setup

This repo includes prompt guidance at:

- [`openwebui/prompts/system.md`](/openwebui/prompts/system.md)

Paste that into your Open WebUI system prompt or model prompt field if you want stronger tool-use behavior.

Recommended model in Open WebUI:

- `llama3.1:8b`

## Verify The Backend Before Using Open WebUI

Run tests:

```sh
cd backend && npm test
```

Direct backend verification:

```sh
curl -sS http://localhost:8000/health
```

Expected:

```json
{"status":"ok"}
```

Search verification:

```sh
curl -sS -X POST http://localhost:8000/api/search-place \
  -H 'content-type: application/json' \
  -d '{"query":"coffee shop","location":"Kemang Jakarta Selatan"}'
```

Expected response includes fields like:

- `selected`
- `links.googleMaps`
- `links.directions`
- `links.embeddedMapPage`
- `selected.staticMapUrl`
- `answer_markdown`

## How To Use In Open WebUI

Example prompts:

- `Find me a coffee shop in Kemang`
- `Where can I eat ramen in BSD?`
- `Nearest hospital in Senayan`
- `Find me a hotel near Malioboro`

Expected behavior:

1. The assistant summarizes the place result in chat.
2. Open WebUI shows the tool call as a `Source`.
3. The backend tool result contains:
   - static map
   - Google Maps link
   - directions link
   - `Open Embedded Map` page URL
4. Open the embedded map page to view the map directly in the browser.

## Important Open WebUI Behavior

In this Open WebUI version, OpenAPI tool output is not always rendered directly inside the assistant bubble.

What currently happens:

- the assistant bubble summarizes the selected place
- the rich tool payload appears under `Source`
- the static map image and full links are visible in the tool result
- the standalone `/map-view` page opens a directly rendered embedded map in the browser

This project uses the embedded map page as the most reliable way to satisfy the “embedded map or open a link” requirement without modifying Open WebUI itself.

## Embedded Map Page

The backend exposes:

- `/map-view`

This page renders:

- place title
- address
- embedded browser map
- `Get Directions`
- `Open in Google Maps`
- static map image

The backend generates that page URL automatically and returns it in:

- `links.embeddedMapPage`
- `selected.embeddedMapPageUrl`

## Testing

Run all backend tests:

```sh
cd backend && npm test
```

Current test coverage includes:

- backend config
- Google Places normalization
- route validation
- tool contract
- OpenAPI schema
- embedded map page rendering

## Troubleshooting

### Google API returns `REQUEST_DENIED`

Your API key is probably using the wrong restriction type.

Fix:

- remove `HTTP referrer` restriction
- use `IP address` restriction or `None` for testing
- make sure `Places API` and `Maps Static API` are enabled

### Open WebUI does not discover the tool

Check:

- [http://localhost:8000/openapi.json](http://localhost:8000/openapi.json)
- backend is running
- Open WebUI connection URL is correct

### Open WebUI shows only text summary in chat

That is expected in this OpenAPI tool-server flow.

Use:

- the `Source` tool result for the raw map payload
- the `Open Embedded Map` page for the actual embedded browser map

### Embedded map page URL is wrong

Check `PUBLIC_BASE_URL` in [`backend/.env`](/backend/.env).

For local use it should usually be:

```env
PUBLIC_BASE_URL=http://localhost:8000
```

## Demo Flow

For evaluation, this is the cleanest demo:

1. Open Open WebUI.
2. Ask for a place, for example `Find me a coffee shop in Kemang`.
3. Let the assistant summarize the top result.
4. Open the `searchPlace` source or the embedded map page URL from the tool result.
5. Show:
   - the embedded map page
   - `Get Directions`
   - `Open in Google Maps`
6. Explain that Open WebUI is the chat interface and the backend-hosted embedded map page is the direct map-rendering surface.

## Notes

- The Google Maps API key stays on the backend.
- Open WebUI never needs the Google API key directly.
- The old Python tool flow is kept only as reference in `openwebui/tools/`.
- The Express backend is structured with routers, controllers, middleware, and tests to keep the code easy to review.
