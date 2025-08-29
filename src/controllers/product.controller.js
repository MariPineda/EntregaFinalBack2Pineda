const productService = require('../services/product.service');

module.exports = {
    getAll: async (req, res) => {
        try {
            const { limit = 10, page = 1, sort, query } = req.query;
            const filter = {};
            const options = {
                page: parseInt(page),
                limit: parseInt(limit),
                sort: sort ? { price: sort === 'asc' ? 1 : -1 } : {}
            };

            if (query) {
                if (query === 'true' || query === 'false') {
                    filter.status = query === 'true';
                } else {
                    filter.category = query;
                }
            }

            const result = await productService.getAllProducts(filter, options);

            const base = `/api/products?limit=${limit}&sort=${sort || ''}&query=${query || ''}`;
            res.json({
                status: "success",
                payload: result.docs,
                totalPages: result.totalPages,
                prevPage: result.prevPage,
                nextPage: result.nextPage,
                page: result.page,
                hasPrevPage: result.hasPrevPage,
                hasNextPage: result.hasNextPage,
                prevLink: result.hasPrevPage ? `${base}&page=${result.prevPage}` : null,
                nextLink: result.hasNextPage ? `${base}&page=${result.nextPage}` : null
            });
        } catch (error) {
            console.error('❌ Error en getAll:', error);
            res.status(500).json({ error: 'Error interno del servidor' });
        }
    },

    getById: async (req, res) => {
        try {
            const product = await productService.getProductById(req.params.pid);
            if (!product) return res.status(404).send('Producto no encontrado');
            res.json(product);
        } catch (error) {
            console.error('❌ Error en getById:', error);
            res.status(500).json({ error: error.message });
        }
    },

    create: async (req, res) => {
        try {
            const product = await productService.createProduct(req.body);

            if (req.app.get('io')) {
                const all = await productService.getAllProducts({}, { limit: 1000, page: 1 }); // opcional: limitar a 1000
                req.app.get('io').emit('update-products', all.docs);
            }

            res.status(201).json(product);
        } catch (error) {
            console.error('❌ Error en create:', error);
            res.status(500).json({ error: error.message });
        }
    },

    update: async (req, res) => {
        try {
            const updated = await productService.updateProduct(req.params.pid, req.body);
            if (!updated) return res.status(404).send('Producto no encontrado');

            if (req.app.get('io')) {
                const all = await productService.getAllProducts({}, { limit: 1000, page: 1 });
                req.app.get('io').emit('update-products', all.docs);
            }

            res.json(updated);
        } catch (error) {
            console.error('❌ Error en update:', error);
            res.status(500).json({ error: error.message });
        }
    },

    delete: async (req, res) => {
        try {
            const success = await productService.deleteProduct(req.params.pid);
            if (!success) return res.status(404).send('Producto no encontrado');

            if (req.app.get('io')) {
                const all = await productService.getAllProducts({}, { limit: 1000, page: 1 });
                req.app.get('io').emit('update-products', all.docs);
            }

            res.json({ message: 'Producto eliminado' });
        } catch (error) {
            console.error('❌ Error en delete:', error);
            res.status(500).json({ error: error.message });
        }
    }
};
