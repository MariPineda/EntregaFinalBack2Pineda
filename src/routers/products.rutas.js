const express = require('express');
const router = express.Router();
const controller = require('../controllers/product.controller');
const { requireAuth, auth } = require('../middlewares/auth');

module.exports = (io) => {
    router.get('/', controller.getAll);
    router.get('/:pid', controller.getById);
    router.post('/', requireAuth, auth(['admin']), (req, res) => controller.create(req, res, io));
    router.put('/:pid', requireAuth, auth(['admin']), (req, res) => controller.update(req, res, io));
    router.delete('/:pid', requireAuth, auth(['admin']), (req, res) => controller.delete(req, res, io)); 

    return router;
};


