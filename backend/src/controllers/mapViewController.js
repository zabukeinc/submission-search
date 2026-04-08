function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function buildMapEmbedUrl(lat, lng) {
  const params = new URLSearchParams({
    q: `${lat},${lng}`,
    z: '15',
    output: 'embed',
  })

  return `https://www.google.com/maps?${params}`
}

export function renderMapViewController(req, res) {
  const { name = '', address = '', lat, lng, maps, directions, image } = req.query

  if (!name || !address || !lat || !lng || !maps || !directions) {
    return res.status(400).send('Missing map view parameters.')
  }

  const safeName = escapeHtml(name)
  const safeAddress = escapeHtml(address)
  const safeMaps = escapeHtml(maps)
  const safeDirections = escapeHtml(directions)
  const safeImage = image ? escapeHtml(image) : ''
  const embedUrl = buildMapEmbedUrl(lat, lng)

  const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${safeName} | HeyPico Map</title>
    <style>
      :root {
        color-scheme: light;
        font-family: Arial, sans-serif;
      }

      body {
        margin: 0;
        background: #f5f1e8;
        color: #1f1f1f;
      }

      main {
        max-width: 960px;
        margin: 0 auto;
        padding: 24px;
      }

      .card {
        background: #fffdf9;
        border: 1px solid #e5d8c2;
        border-radius: 18px;
        overflow: hidden;
        box-shadow: 0 20px 60px rgba(51, 36, 20, 0.08);
      }

      .copy {
        padding: 24px;
      }

      h1 {
        margin: 0 0 8px;
        font-size: 32px;
        line-height: 1.1;
      }

      p {
        margin: 0;
        color: #4f4335;
        font-size: 16px;
        line-height: 1.5;
      }

      .actions {
        display: flex;
        gap: 12px;
        flex-wrap: wrap;
        margin-top: 20px;
      }

      .actions a {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 12px 18px;
        border-radius: 999px;
        text-decoration: none;
        font-weight: 600;
      }

      .primary {
        background: #1f6feb;
        color: #ffffff;
      }

      .secondary {
        background: #efe2cc;
        color: #3b2e22;
      }

      iframe,
      img {
        display: block;
        width: 100%;
        border: 0;
      }

      iframe {
        height: 420px;
      }

      img {
        max-height: 320px;
        object-fit: cover;
        border-top: 1px solid #e5d8c2;
      }

      .helper {
        margin-top: 18px;
        font-size: 14px;
        color: #6e6152;
      }
    </style>
  </head>
  <body>
    <main>
      <section class="card">
        <div class="copy">
          <h1>${safeName}</h1>
          <p>${safeAddress}</p>
          <div class="actions">
            <a class="primary" href="${safeDirections}" target="_blank" rel="noreferrer">Get Directions</a>
            <a class="secondary" href="${safeMaps}" target="_blank" rel="noreferrer">Open in Google Maps</a>
          </div>
          <p class="helper">This page gives you an embedded map view outside the Open WebUI tool panel so the location is visible directly in the browser.</p>
        </div>
        <iframe
          title="Map for ${safeName}"
          loading="lazy"
          referrerpolicy="no-referrer-when-downgrade"
          src="${embedUrl}"
        ></iframe>
        ${safeImage ? `<img alt="Static map for ${safeName}" src="${safeImage}" />` : ''}
      </section>
    </main>
  </body>
</html>`

  return res.type('html').send(html)
}
