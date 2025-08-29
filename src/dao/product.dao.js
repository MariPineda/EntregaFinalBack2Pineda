const Product = require('../models/Product');

class ProductDAO {
    async getAll(filter = {}, options = {}) {
        return await Product.paginate(filter, options);
    }

    async getById(id) {
        return await Product.findById(id);
    }

    async create(data) {
        return await Product.create(data);
    }

    async update(id, data) {
        return await Product.findByIdAndUpdate(id, data, { new: true });
    }

    async delete(id) {
        return await Product.findByIdAndDelete(id);
    }
}

module.exports = new ProductDAO();
