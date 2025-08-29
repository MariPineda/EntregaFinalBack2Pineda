const mongoose = require('mongoose');
const mongoosePaginate = require('mongoose-paginate-v2');

const productSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    code: { 
        type: String, 
        required: true, 
        unique: true 
    },
    price: { 
        type: Number, 
        required: true, 
        min: [0, 'El precio debe ser mayor o igual a 0'] 
    },
    stock: { 
        type: Number, 
        required: true, 
        min: [0, 'El stock debe ser mayor o igual a 0'] 
    },
    category: { type: String, required: true },
    status: { type: Boolean, default: true },
    thumbnails: [String]
});

productSchema.plugin(mongoosePaginate);
module.exports = mongoose.model('Product', productSchema);
