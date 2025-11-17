import { Router } from 'express';
import { getRealTimeProducts } from '../controllers/views.controllers.js';

const router = Router();


router.get('/realtimeproducts', getRealTimeProducts);

router.get('/', (req, res) => {
  res.render('partials/realTimeProducts', { products: [] });
});

export default router;