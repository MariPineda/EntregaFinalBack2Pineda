const express = require('express');
const router = express.Router(); 
const passport = require('passport'); 
const mongoose = require('mongoose');
const Product = require('../models/Product');
const Cart = require('../models/Cart');  
const ticketService = require('../services/ticket.service');
const {auth, requireAuth, isAdmin} = require('../middlewares/auth')

router.get('/', (req, res) => {
    res.redirect('/products');  
}); 

router.get('/login', (req, res) => {
    res.render('login');
}); 

router.get('/register', (req, res) => {
    res.render('register');
});

router.get('/profile',
    passport.authenticate('jwt', {
        session: false,
        failureRedirect: '/unauthorized' 
    }),
    auth(['admin', 'user']), 
    (req, res) => {
        res.render('profile', { user: req.user });
    }
);

router.get('/unauthorized', (req, res) => {
    res.status(403).render('unauthorized');
});


// Vista principal de productos con filtros y carrito automático
router.get('/products', async (req, res) => {
    try {
        const { limit = 10, page = 1, sort, query } = req.query;

        // Filtro por categoría o status
        const filter = query
            ? ['true', 'false'].includes(query)
                ? { status: query === 'true' }
                : { category: query }
            : {};

        // Opciones de paginación y ordenamiento
        const options = {
            limit: parseInt(limit),
            page: parseInt(page),
            sort: sort ? { price: sort === 'asc' ? 1 : -1 } : {},
            lean: true
        };

        // Crear carrito si no existe en cookies
        let cartId = req.cookies.cartId;
        if (!cartId) {
            const newCart = await Cart.create({ products: [] });
            cartId = newCart._id.toString();
            res.cookie('cartId', cartId, { httpOnly: true });
        }

        const result = await Product.paginate(filter, options);

        res.render('productList', {
            ...result,
            limit,
            sort,
            query,
            cartId, 
            showCartButton: true, 
            title: 'Catálogo de Productos'
        });
    } catch (error) {
        console.error('Error en /products:', error);
        res.status(500).send('Error interno del servidor');
    }
});

// Vista de un producto individual
router.get('/products/:pid', async (req, res) => {
    try {
        const { pid } = req.params;

        if (!mongoose.Types.ObjectId.isValid(pid)) {
            return res.status(400).render('error', { message: 'ID de producto inválido' });
        }

        let cartId = req.cookies.cartId;
        if (!cartId) {
            const newCart = await Cart.create({ products: [] });
            cartId = newCart._id.toString();
            res.cookie('cartId', cartId, { httpOnly: true });
        }

        const product = await Product.findById(pid).lean();
        if (!product) return res.status(404).render('notFound', { message: 'Producto no encontrado' });

        res.render('productDetails', {
            product,
            cartId,
            showCartButton: true
        });
    } catch (err) {
        console.error('Error al mostrar producto:', err);
        res.status(500).render('error', { message: 'Error interno del servidor' });
    }
});

router.get('/realtimeproducts',
    requireAuth,
    isAdmin,
    async (req, res) => {
        try {
            const products = await Product.find().lean();

            let cartId = req.cookies.cartId;
            if (!cartId) {
                const newCart = await Cart.create({ products: [] });
                cartId = newCart._id.toString();
                res.cookie('cartId', cartId, { httpOnly: true });
            }

            res.render('realTimeProducts', {
                products,
                cartId,
                user: req.user,
                showCartButton: false
            });
        } catch (err) {
            console.error('Error al cargar productos en tiempo real:', err);
            res.status(500).render('error', { message: 'Error interno' });
        }
    }
);

router.get('/carts/:cid',  requireAuth, auth(['user', 'admin']), async (req, res) => {//
    try {
        const { cid } = req.params;

        if (!mongoose.Types.ObjectId.isValid(cid)) {
            return res.status(400).render('error', { message: 'ID de carrito inválido' });
        }

        const cart = await Cart.findById(cid).populate('products.product').lean();
        if (!cart) return res.status(404).render('notFound', { message: 'Carrito no encontrado' });

        res.render('cartDetails', { cart });
    } catch (err) {
        console.error('Error al mostrar carrito:', err);
        res.status(500).render('error', { message: 'Error al cargar el carrito' });
    }
}); 

router.get('/ticket/:tid', requireAuth, async (req, res) => {
    try {
        const { tid } = req.params;

        const ticket = await ticketService.getTicketById(tid);

        if (!ticket) {
            return res.status(404).render('notFound', {
                message: '🎟️ Ticket no encontrado'
            });
        }

        const acceptsHTML = req.headers.accept?.includes('text/html');

        if (acceptsHTML) {
            res.render('ticketDetails', {
                ticket,
                title: 'Detalles del Ticket'
            });
        } else {
            res.status(200).json({
                status: 'success',
                ticket: ticket
            });
        }
    } catch (err) {
        console.error('❌ Error al cargar ticket:', err);

        const acceptsHTML = req.headers.accept?.includes('text/html');

        if (acceptsHTML) {
            res.status(500).render('error', {
                message: 'Error interno al mostrar el ticket'
            });
        } else {
            res.status(500).json({
                status: 'error',
                message: 'Error interno al mostrar el ticket'
            });
        }
    }
});


module.exports = router;


