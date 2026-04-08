# Assumptions

- Open WebUI is the only frontend required for the submission.
- Ollama runs locally on the local device.
- The backend is the only component allowed to access the Google Maps API key.
- Google Maps output can be delivered as structured place data plus map and directions links in chat.
- The backend can run separately from Open WebUI and expose a small HTTP API for tool calls.

## Tradeoffs

- Static map rendering is used because Open WebUI reliably renders markdown images and links in chat.
- The backend selects the best available candidate from Google Places results and returns a clarification state when it cannot find a confident match.
- The initial implementation focuses on Places search and Google Maps links rather than full turn-by-turn route summaries.
