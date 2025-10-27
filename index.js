//Importacion de modulos
import express from "express"
import fs from "fs/promises"

//Constantes Servidor y Puerto
const servidor = express()
const Port = 8080

//Clases de Product y Cart
class productManager {

    constructor() {
        this.path = 'products.txt'
        this.idCounter = 1;
    }

    async leerProductManagerAsync() {
        try {
            const dataProducts = await fs.readFile("products.txt", {encoding: "utf-8"})
            if (dataProducts.trim() === '') return [];
            const productsArray = JSON.parse(dataProducts);
            if (productsArray.length > 0) {
                this.idCounter = Math.max(...productsArray.map(p => p.id)) + 1;
            }
            return productsArray
        } catch(error){
            if (error.code === 'ENOENT'){
                return [];
            }
            console.log("Hubo un error al leer products.txt", error.message);
            throw error;
        }
    }

    async guardarProductsAsync(products) {
        try {
            const jsonString = JSON.stringify(products, null, 2);
            await fs.writeFile(this.path, jsonString);
        } catch (error) {
            console.log("Hubo un error al guardar products.txt", error.message);
            throw error;
        }
    }

    async getProducts(limit = undefined) {
        const products = await this.leerProductManagerAsync();
        if (limit) {
            return products.slice(0, limit);
        }
        return products;
    }

    async añadirProduct(obj) {
        const { title, description, code, price, status, stock, category, thumbnails } = obj;
        if (!title || !description || !code || !price || status === undefined || !stock || !category) {
            throw new Error("Todos los campos obligatorios deben estar presentes");
        }
        
        const products = await this.leerProductManagerAsync();
        const existingProduct = products.find(p => p.code === code);
        if (existingProduct) {
            throw new Error("El código del producto ya existe");
        }

        const nuevoId = this.idCounter++;
        const nuevoProducto = {
            id: nuevoId,
            title,
            description,
            code,
            price,
            status,
            stock,
            category,
            thumbnails: thumbnails || []
        }

        products.push(nuevoProducto);
        await this.guardarProductsAsync(products);
        return nuevoProducto;
    }

    async actualizarProduct(id, obj) {
        const products = await this.leerProductManagerAsync();
        const index = products.findIndex(p => p.id === id);
        if (index === -1) {
            throw new Error("Producto no encontrado");
        }
        // No permite cambiar el ID
        const { id: ignore, ...updateData } = obj;
        products[index] = { ...products[index], ...updateData, id };

        await this.guardarProductsAsync(products);
        return products[index];
    }
    async eliminarProduct(id) {
        const products = await this.leerProductManagerAsync();
        const initialLength = products.length;
        const updatedProducts = products.filter(p => p.id !== id);
        if (updatedProducts.length === initialLength) {
            throw new Error("Producto no encontrado");
        }

        await this.guardarProductsAsync(updatedProducts);
        return true;
    }
}
class cartManager {

    constructor () {
        this.path = 'carts.txt'
        this.idCounter = 1;
    }

   async leerCartMaganerAsync () {
    try {
        const dataCarts = await fs.readFile(this.path, {encoding: "utf-8"})
        if (dataCarts.trim() === '') return [];
        const cartsArray = JSON.parse(dataCarts);
        if (cartsArray.length > 0) {
            this.idCounter = Math.max(...cartsArray.map(c => c.id)) + 1;
        }
        return cartsArray
    } catch (error) {
        if (error.code === 'ENOENT'){
            return [];
        }
        console.log("Hubo un error al leer carts.txt", error.message);
        throw error;
    }
   }

   async guardarCartsAsync(carts) {
        try {
            const jsonString = JSON.stringify(carts, null, 2);
            await fs.writeFile(this.path, jsonString);
        } catch (error) {
            console.log("Hubo un error al guardar carts.txt", error.message);
            throw error;
        }
   }

   async getCarts() {
        return await this.leerCartMaganerAsync();
   }

   async getCartById(id) {
        const carts = await this.leerCartMaganerAsync();
        const cart = carts.find(c => c.id === id);
        return cart || null;
   }

   async añadirCart() {
        const carts = await this.leerCartMaganerAsync();
        const nuevoId = this.idCounter++;
        const nuevoCarrito = {
            id: nuevoId,
            products: []
        };

        carts.push(nuevoCarrito);
        await this.guardarCartsAsync(carts);
        return nuevoCarrito;
   }

   async añadirProductToCart(cartId, productId, quantity = 1) {
        const carts = await this.leerCartMaganerAsync();
        const cartIndex = carts.findIndex(c => c.id === cartId);
        if (cartIndex === -1) {
            throw new Error("Carrito no encontrado");
        }

        const existingProductIndex = carts[cartIndex].products.findIndex(p => p.product === productId);
        if (existingProductIndex !== -1) {
            carts[cartIndex].products[existingProductIndex].quantity += quantity;
        } else {
            carts[cartIndex].products.push({ product: productId, quantity });
        }

        await this.guardarCartsAsync(carts);
        return carts[cartIndex];
   }
}

//Constantes de las clases
const product = new productManager
const cart = new cartManager

//Servidor
servidor.use(express.json())

//Rutas de Product
servidor.get("/api/products", async (req, res) => {
    try {
        const limit = req.query.limit ? parseInt(req.query.limit) : undefined;
        const products = await product.getProducts(limit);
        res.json(products);
    } catch (error) {
        res.status(500).json({ error: "Error al obtener productos" });
    }
}) 

servidor.get("/api/products/:id", async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const productFound = await product.getProductById(id);
        if (!productFound) {
            return res.status(404).json({ error: "Producto no encontrado" });
        }
        res.json(productFound);
    } catch (error) {
        res.status(500).json({ error: "Error al obtener producto" });
    }
})

servidor.post("/api/products", async (req, res) => {
    try {
        const nuevoProducto = await product.añadirProduct(req.body);
        res.status(201).json(nuevoProducto);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
}) 

servidor.put("/api/products/:id", async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const updatedProduct = await product.actualizarProduct(id, req.body);
        res.json(updatedProduct);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
})

servidor.delete("/api/products/:id", async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        await product.eliminarProduct(id);
        res.status(204).end();
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
})


//Rutas de Cart
servidor.get("/api/carts", async (req, res) => {
    try {
        const carts = await cart.getCarts();
        res.json(carts);
    } catch (error) {
        res.status(500).json({ error: "Error al obtener carritos" });
    }
})

servidor.get("/api/carts/:id", async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const cartFound = await cart.getCartById(id);
        if (!cartFound) {
            return res.status(404).json({ error: "Carrito no encontrado" });
        }
        res.json(cartFound);
    } catch (error) {
        res.status(500).json({ error: "Error al obtener carrito" });
    }
})

servidor.post("/api/carts", async (req, res) => {
    try {
        const nuevoCarrito = await cart.añadirCart();
        res.status(201).json(nuevoCarrito);
    } catch (error) {
        res.status(500).json({ error: "Error al crear carrito" });
    }
})

servidor.post("/api/carts/:cid/product/:pid", async (req, res) => {
    try {
        const cartId = parseInt(req.params.cid);
        const productId = parseInt(req.params.pid);
        const { quantity } = req.body;
        const updatedCart = await cart.añadirProductToCart(cartId, productId, quantity);
        res.json(updatedCart);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
})


//Mensaje al iniciar host
servidor.listen(Port, () => {
    console.log(`Servidor iniciado en Tiempo Real Puerto: ${Port}`)
})