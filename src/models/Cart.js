const mongoose = require('mongoose');

const cartSchema = new mongoose.Schema({
    products: [{
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        quantity: { 
            type: Number, 
            default: 1, 
            min: [1, 'La cantidad mínima es 1'] 
        }
    }]
});

module.exports = mongoose.model('Cart', cartSchema);
