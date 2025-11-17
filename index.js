import express from 'express';
import { engine } from 'express-handlebars';
import { Server } from 'socket.io';
import viewsRouter from './routes/views.routes.js';
import productsRouter from './routes/products.routes.js';
import { getProducts, addProduct, deleteProduct } from './controllers/products.controllers.js';

const app = express();
const PORT = 8080;

app.engine('handlebars', engine({
  defaultLayout: 'main',
  layoutsDir: './views/layouts',
  partialsDir: './views/partials'
}));
app.set('view engine', 'handlebars');
app.set('views', './views');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

app.use('/', viewsRouter);
app.use('/products', productsRouter);

const httpServer = app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});

const io = new Server(httpServer);

let ioInstance = null;

export const setIoInstance = (io) => {
  ioInstance = io;
};

export const getIoInstance = () => {
  return ioInstance;
};

io.on('connection', (socket) => {
  console.log('Nuevo cliente conectado');

  socket.on('addProduct', async (productData) => {
    try {
      addProduct(productData);
      io.emit('updateProducts', getProducts());
    } catch (error) {
      console.error('Error al agregar producto:', error.message);
    }
  });

  socket.on('deleteProduct', async (id) => {
    try {
      const deleted = deleteProduct(id);
      if (deleted) {
        io.emit('updateProducts', getProducts());
      }
    } catch (error) {
      console.error('Error al eliminar producto:', error.message);
    }
  });
});

export { getProducts, addProduct, deleteProduct }; // ← Eliminados setIoInstance y getIoInstance