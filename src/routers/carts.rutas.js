const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cart.controller'); 
const { requireAuth, auth } = require('../middlewares/auth');

router.post('/', requireAuth, auth(['user']), cartController.create);

router.get('/:cid', requireAuth, auth(['user']),  cartController.getById);

router.post('/:cid/products/:pid', requireAuth, auth(['user']), cartController.addProduct); 

router.delete('/:cid/products/:pid', requireAuth, auth(['user']), cartController.deleteProduct);

router.put('/:cid', requireAuth, auth(['user']), cartController.updateCart);

router.put('/:cid/products/:pid', requireAuth, auth(['user']), cartController.updateProductQuantity);

router.post('/:cid/purchase', requireAuth, auth(['user']), cartController.purchase);

router.delete('/:cid', requireAuth, auth(['user']), cartController.deleteAllProducts);

module.exports = router;
