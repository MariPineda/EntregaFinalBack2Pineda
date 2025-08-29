const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const ticketSchema = new mongoose.Schema({
    code: {
        type: String,
        unique: true,
        default: uuidv4, 
        required: true
    },
    purchase_datetime: {
        type: Date,
        default: Date.now
    },
    amount: {
        type: Number,
        required: true,
        min: [0, 'La cantidad debe ser mayor o igual a 0']
    },
    purchaser: {
        type: String,
        required: true
    }
});

module.exports = mongoose.model('Ticket', ticketSchema);
