import { Router } from 'express'
import { searchPlaceController } from '../controllers/mapsController.js'
import { validateSearchPlaceRequest } from '../validators/mapsRequest.js'

const router = Router()

router.post('/search-place', validateSearchPlaceRequest, searchPlaceController)

export { router as searchPlaceRouter }
