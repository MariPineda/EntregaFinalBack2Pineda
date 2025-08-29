const passwordDAO = require('../dao/password.dao');

class PasswordRepository {
    async findUserByEmail(email) {
        return await passwordDAO.getUserByEmail(email);
    }

    async changeUserPassword(email, hashedPassword) {
        return await passwordDAO.updatePassword(email, hashedPassword);
    }
}

module.exports = new PasswordRepository();
