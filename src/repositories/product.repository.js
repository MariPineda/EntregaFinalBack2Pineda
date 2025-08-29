const productDAO = require('../dao/product.dao');

class ProductRepository {
    async getAll(filter, options) {
        return await productDAO.getAll(filter, options);
    }

    async getById(id) {
        return await productDAO.getById(id);
    }

    async create(data) {
        return await productDAO.create(data);
    }

    async update(id, data) {
        return await productDAO.update(id, data);
    }

    async delete(id) {
        return await productDAO.delete(id);
    }
}

module.exports = new ProductRepository();
