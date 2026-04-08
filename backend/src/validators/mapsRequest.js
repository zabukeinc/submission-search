function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0
}

export function validateSearchPlaceRequest(req, res, next) {
  const { query, location, limit } = req.body ?? {}

  if (!isNonEmptyString(query)) {
    return res.status(400).json({ error: 'Invalid request body' })
  }

  if (location !== undefined && typeof location !== 'string') {
    return res.status(400).json({ error: 'Invalid request body' })
  }

  if (limit !== undefined && (!Number.isInteger(limit) || limit < 1 || limit > 5)) {
    return res.status(400).json({ error: 'Invalid request body' })
  }

  return next()
}
