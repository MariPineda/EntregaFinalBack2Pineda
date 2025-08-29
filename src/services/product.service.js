const mongoose = require('mongoose');
const ProductRepository = require('../repositories/product.repository');
const ProductDTO = require('../dtos/product.dto');

class ProductService {

    _validateId(id) {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error('ID inválido');
        }
    }

    async getAllProducts(filter, options) {
        try {
            const result = await ProductRepository.getAll(filter, options);
            result.docs = result.docs.map(p => new ProductDTO(p));
            return result;
        } catch (error) {
            throw new Error(`Error obteniendo productos: ${error.message}`);
        }
    }

    async getProductById(id) {
        this._validateId(id);
        try {
            const product = await ProductRepository.getById(id);
            return product ? new ProductDTO(product) : null;
        } catch (error) {
            throw new Error(`Error buscando producto: ${error.message}`);
        }
    }

    async createProduct(data) {
        try {
            const created = await ProductRepository.create(data);
            return new ProductDTO(created);
        } catch (error) {
            throw new Error(`Error creando producto: ${error.message}`);
        }
    }

    async updateProduct(id, data) {
        this._validateId(id);
        try {
            const updated = await ProductRepository.update(id, data);
            return updated ? new ProductDTO(updated) : null;
        } catch (error) {
            throw new Error(`Error actualizando producto: ${error.message}`);
        }
    }

    async deleteProduct(id) {
        this._validateId(id);
        try {
            const deleted = await ProductRepository.delete(id);
            return deleted ? true : false;
        } catch (error) {
            throw new Error(`Error eliminando producto: ${error.message}`);
        }
    }
}

module.exports = new ProductService();
