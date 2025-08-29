const userDAO = require('../dao/user.dao');

class UserRepository {
    async getByEmail(email) {
        return await userDAO.getByEmail(email);
    }

    async getById(id) {
        return await userDAO.getById(id);
    }

    async create(data) {
        return await userDAO.create(data);
    }

    async update(id, data) {
        return await userDAO.update(id, data);
    }
}

module.exports = new UserRepository();

