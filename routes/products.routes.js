import { Router } from 'express';
import { getProducts, addProduct, deleteProduct } from '../controllers/products.controllers.js';
import { getIoInstance } from '../index.js';

const router = Router();

router.get('/', (req, res) => {
  const products = getProducts();
  res.json(products);
});

router.post('/', (req, res) => {
  const { title, price } = req.body;
  if (!title || price === undefined) {
    return res.status(400).json({ error: 'Title and price are required' });
  }
  const newProduct = addProduct({ title, price });
  const io = getIoInstance();
  if (io) {
    io.emit('updateProducts', getProducts());
  }
  res.status(201).json(newProduct);
});

router.delete('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const deleted = deleteProduct(id);
  if (!deleted) {
    return res.status(404).json({ error: 'Product not found' });
  }
  const io = getIoInstance();
  if (io) {
    io.emit('updateProducts', getProducts());
  }
  res.status(204).end();
});

export default router;

