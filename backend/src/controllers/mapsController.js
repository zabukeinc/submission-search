import { searchPlaces } from '../services/googlePlaces.js'

export async function searchPlaceController(req, res, next) {
  try {
    const { query, location = '', limit = 3 } = req.body
    const result = await searchPlaces({ query, location, limit })

    if (!result.selected) {
      return res.status(404).json({
        error: 'No places found',
        ...result,
      })
    }

    return res.json(result)
  } catch (error) {
    return next(error)
  }
}
