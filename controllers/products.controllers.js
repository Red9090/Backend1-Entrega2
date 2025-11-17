let products = [
  { id: 1, title: "Producto 1", price: 100 },
  { id: 2, title: "Producto 2", price: 200 }
];
let nextId = 3;

export const getProducts = () => {
  return products;
};

export const addProduct = (product) => {
  const newProduct = { id: nextId++, ...product };
  products.push(newProduct);
  return newProduct;
};

export const deleteProduct = (id) => {
  const initialLength = products.length;
  products = products.filter(p => p.id !== id);
  return products.length < initialLength;
};