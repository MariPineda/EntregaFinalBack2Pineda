const cartDAO = require('../dao/cart.dao');

class CartRepository {
    async create(cart) {
        return await cartDAO.create(cart); 
    }

    async getById(cid) {
        return await cartDAO.getById(cid);
    }

    async update(cid, data) {
        return await cartDAO.update(cid, data);
    }

    async delete(cid) {
        return await cartDAO.delete(cid);
    }

    async addProduct(cid, pid, qty) {
        return await cartDAO.addProduct(cid, pid, qty);
    }

    async deleteProduct(cid, pid) {
        return await cartDAO.deleteProduct(cid, pid);
    }

    async updateProductQuantity(cid, pid, qty) {
        return await cartDAO.updateProductQuantity(cid, pid, qty);
    }
}

module.exports = new CartRepository();
