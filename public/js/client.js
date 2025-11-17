const socket = io();

document.getElementById('productForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);
  const product = {
    title: formData.get('title'),
    price: formData.get('price')
  };
  socket.emit('addProduct', product);
});

socket.on('updateProducts', (products) => {
  const productList = document.getElementById('productList');
  productList.innerHTML = '';
  products.forEach(product => {
    const div = document.createElement('div');
    div.innerHTML = `
      <strong>${product.title}</strong> - $${product.price} 
      <button onclick="deleteProduct(${product.id})">Eliminar</button>
    `;
    productList.appendChild(div);
  });
});

function deleteProduct(id) {
  socket.emit('deleteProduct', id);
}