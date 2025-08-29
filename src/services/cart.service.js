const CartRepository = require('../repositories/cart.repository');
const Product = require('../models/Product');
const TicketRepository = require('../repositories/ticket.repository');
const TicketDTO = require('../dtos/ticket.dto');
const CartDTO = require('../dtos/cart.dto');
const { v4: uuidv4 } = require('uuid');

class CartService {
    async createCart() {
        try {
            return await CartRepository.create();
        } catch (error) {
            throw new Error('Error al crear carrito: ' + error.message);
        }
    }

    async getCartById(cid) {
        try {
            const cart = await CartRepository.getById(cid);
            if (!cart) throw new Error('Carrito no encontrado');
            return new CartDTO(cart);
        } catch (error) {
            throw new Error('Error al obtener carrito: ' + error.message);
        }
    }

    async addProduct(cid, pid, quantity) {
        try {
            const cart = await CartRepository.addProduct(cid, pid, quantity);
            return new CartDTO(cart);
        } catch (error) {
            throw new Error('Error al agregar producto al carrito: ' + error.message);
        }
    }

    async deleteProduct(cid, pid) {
        try {
            const cart = await CartRepository.deleteProduct(cid, pid);
            return new CartDTO(cart);
        } catch (error) {
            throw new Error('Error al eliminar producto del carrito: ' + error.message);
        }
    }

    async updateCart(cid, products) {
        try {
            const cart = await CartRepository.update(cid, { products });
            return new CartDTO(cart);
        } catch (error) {
            throw new Error('Error al actualizar el carrito: ' + error.message);
        }
    }

    async updateProductQuantity(cid, pid, quantity) {
        try {
            const cart = await CartRepository.updateProductQuantity(cid, pid, quantity);
            return new CartDTO(cart);
        } catch (error) {
            throw new Error('Error al actualizar la cantidad del producto: ' + error.message);
        }
    }

    async clearCart(cid) {
        try {
            const cart = await CartRepository.update(cid, { products: [] });
            return new CartDTO(cart);
        } catch (error) {
            throw new Error('Error al vaciar el carrito: ' + error.message);
        }
    }

    async purchaseCart(cartId, purchaserEmail) {
        try {
            const cart = await CartRepository.getById(cartId);
            if (!cart) throw new Error('Carrito no encontrado');

            let totalAmount = 0;
            const productsNoStock = [];

            for (const item of cart.products) {
                const product = await Product.findById(item.product._id);
                if (!product) continue;

                if (product.stock >= item.quantity) {
                    product.stock -= item.quantity;
                    await product.save();
                    totalAmount += product.price * item.quantity;
                } else {
                    productsNoStock.push(product._id);
                }
            }

            cart.products = cart.products.filter(p => !productsNoStock.includes(p.product._id));
            await cart.save();

            if (totalAmount === 0) {
                return {
                    ticket: null,
                    productsNoStock,
                    message: 'No hay stock suficiente para completar la compra'
                };
            }

            const ticket = await TicketRepository.create({
                code: uuidv4(),
                amount: totalAmount,
                purchaser: purchaserEmail
            });

            return {
                ticket: new TicketDTO(ticket),
                productsNoStock,
                message: productsNoStock.length
                    ? 'Compra parcial realizada'
                    : 'Compra completa realizada'
            };
        } catch (error) {
            throw new Error('Error durante la compra: ' + error.message);
        }
    }
}

module.exports = new CartService();

