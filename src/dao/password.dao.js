const User = require('../models/User');

class PasswordDAO {
    async getUserByEmail(email) {
        return await User.findOne({ email });
    }

    async updatePassword(email, hashedPassword) {
        return await User.updateOne({ email }, { password: hashedPassword });
    }
}

module.exports = new PasswordDAO();
