const ticketRepository = require('../repositories/ticket.repository');
const cartRepository = require('../repositories/cart.repository');
const productService = require('../services/product.service');
const TicketDTO = require('../dtos/ticket.dto');
const mongoose = require('mongoose');  

class TicketService {
    async getTicketById(id) {
        try {
            if (!mongoose.Types.ObjectId.isValid(id)) {
                throw new Error('ID de ticket inválido');
            }

            const ticket = await ticketRepository.findById(id);
            if (!ticket) {
                throw new Error('Ticket no encontrado');
            }

            return new TicketDTO(ticket);
        } catch (err) {
            console.error('Error en ticket.service:', err.message);
            throw err;
        }
    }t
    async createTicket(purchaser, amount) {
        try {
            const newTicket = await ticketRepository.create({
                amount,
                purchaser
            });

            return new TicketDTO(newTicket);
        } catch (err) {
            console.error('Error creando el ticket:', err.message);
            throw new Error('Error creando el ticket');
        }
    }
    async processPurchase(cartId, purchaser) {
        try {
            const cart = await cartRepository.getById(cartId);
            if (!cart) throw new Error('Carrito no encontrado');

            const totalAmount = cart.products.reduce((total, item) => total + (item.product.price * item.quantity), 0);

            const ticket = await this.createTicket(purchaser, totalAmount);

            for (const item of cart.products) {
                const product = item.product;
                const quantity = item.quantity;

                if (product.stock < quantity) {
                    throw new Error(`Stock insuficiente para el producto ${product.title}`);
                }

                const newStock = product.stock - quantity;

                await productService.updateProduct(product._id, { stock: newStock });
            }

            await cartRepository.clearCart(cartId);

            return ticket;  
        } catch (err) {
            console.error('Error procesando la compra:', err.message);
            throw new Error('Error procesando la compra');
        }
    }
}

module.exports = new TicketService();
