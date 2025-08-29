const ticketService = require('../services/ticket.service');

module.exports = {
    getTicketById: async (req, res) => {
        try {
            const ticket = await ticketService.getTicketById(req.params.id);
            if (!ticket) return res.status(404).json({ status: 'error', message: 'Ticket no encontrado' });

            res.json({ status: 'success', ticket });
        } catch (err) {
            res.status(500).json({ message: 'Error interno', error: err.message });
        }
    }
};
