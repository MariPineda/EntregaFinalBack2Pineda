const Ticket = require('../models/Ticket');

class TicketDAO {
    async create(data) {
        return await Ticket.create(data);
    }

    async findById(id) {
        return await Ticket.findById(id);
    }

    async findByCode(code) {
        return await Ticket.findOne({ code });
    }
}

module.exports = new TicketDAO();
