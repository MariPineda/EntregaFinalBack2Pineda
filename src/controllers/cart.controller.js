const cartService = require('../services/cart.service');

module.exports = {
    create: async (req, res) => {
        try {
            const cart = await cartService.createCart();
            res.status(201).json({ status: 'success', cart });
        } catch (error) {
            console.error('❌ Error creando carrito:', error);
            res.status(500).json({ status: 'error', message: error.message });
        }
    },

    getById: async (req, res) => {
        try {
            const { cid } = req.params;
            const cart = await cartService.getCartById(cid);
            res.json({ status: 'success', cart });
        } catch (error) {
            console.error('❌ Error obteniendo carrito:', error);
            res.status(500).json({ status: 'error', message: error.message });
        }
    },

    addProduct: async (req, res) => {
        try {
            const { cid, pid } = req.params;
            const quantity = req.body?.quantity ?? 1;
            const cart = await cartService.addProduct(cid, pid, quantity);
            res.json({ status: 'success', message: 'Producto agregado al carrito', cart });
        } catch (error) {
            console.error('❌ Error agregando producto:', error);
            res.status(500).json({ status: 'error', message: error.message });
        }
    },

    deleteProduct: async (req, res) => {
        try {
            const { cid, pid } = req.params;
            const cart = await cartService.deleteProduct(cid, pid);
            res.json({ status: 'success', message: 'Producto eliminado del carrito', cart });
        } catch (error) {
            console.error('❌ Error eliminando producto:', error);
            res.status(500).json({ status: 'error', message: error.message });
        }
    },

    updateCart: async (req, res) => {
        try {
            const { cid } = req.params;
            const { products } = req.body;
            const cart = await cartService.updateCart(cid, products);
            res.json({ status: 'success', message: 'Carrito actualizado', cart });
        } catch (error) {
            console.error('❌ Error actualizando carrito:', error);
            res.status(500).json({ status: 'error', message: error.message });
        }
    },

    updateProductQuantity: async (req, res) => {
        try {
            const { cid, pid } = req.params;
            const { quantity } = req.body;
            const cart = await cartService.updateProductQuantity(cid, pid, quantity);
            res.json({ status: 'success', message: 'Cantidad actualizada', cart });
        } catch (error) {
            console.error('❌ Error actualizando cantidad:', error);
            res.status(500).json({ status: 'error', message: error.message });
        }
    },

    deleteAllProducts: async (req, res) => {
        try {
            const { cid } = req.params;
            const cart = await cartService.clearCart(cid);
            res.json({ status: 'success', message: 'Carrito vaciado', cart });
        } catch (error) {
            console.error('❌ Error vaciando carrito:', error);
            res.status(500).json({ status: 'error', message: error.message });
        }
    },

    purchase: async (req, res) => {
        try {
            const { cid } = req.params;
            const user = req.user;
            const result = await cartService.purchaseCart(cid, user.email);
            res.status(200).json({ status: 'success', ...result });
        } catch (error) {
            console.error('❌ Error en la compra:', error);
            res.status(500).json({ status: 'error', message: error.message });
        }
    }
};
