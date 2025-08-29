const ticketDAO = require('../dao/ticket.dao');

class TicketRepository {
    async create(ticketData) {
        return await ticketDAO.create(ticketData);
    }

    async findById(id) {
        return await ticketDAO.findById(id);
    }

    async findByCode(code) {
        return await ticketDAO.findByCode(code);
    }
}

module.exports = new TicketRepository();


