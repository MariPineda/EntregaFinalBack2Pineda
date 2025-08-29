const Cart = require('../models/Cart');

class CartDAO {
    async create(cartData = { products: [] }) {
        return await Cart.create(cartData);
    }

    async getById(cid) {
        return await Cart.findById(cid).populate('products.product');
    }

    async update(cid, data) {
        return await Cart.findByIdAndUpdate(cid, data, { new: true });
    }

    async delete(cid) {
        return await Cart.findByIdAndDelete(cid);
    }

    async addProduct(cid, pid, quantity = 1) {
        const cart = await Cart.findById(cid);
        if (!cart) throw new Error('Carrito no encontrado');

        const productIndex = cart.products.findIndex(p => p.product.toString() === pid);

        if (productIndex !== -1) {
            cart.products[productIndex].quantity += quantity;
        } else {
            cart.products.push({ product: pid, quantity });
        }

        await cart.save();
        return cart;
    }  

    async deleteProduct(cid, pid) {
        return await Cart.findByIdAndUpdate(
            cid,
            { $pull: { products: { product: pid } } },
            { new: true }
        );
    }

    async updateProductQuantity(cid, pid, quantity) {
        return await Cart.findOneAndUpdate(
            { _id: cid, 'products.product': pid },
            { $set: { 'products.$.quantity': quantity } },
            { new: true }
        );
    }
}

module.exports = new CartDAO();
