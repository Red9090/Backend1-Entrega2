import { getProducts } from './products.controllers.js';

export const getRealTimeProducts = (req, res) => {
  res.render('partials/realTimeProducts', { products: getProducts() });
};