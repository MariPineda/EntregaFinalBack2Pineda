const User = require('../models/User');

class UserDAO {
    async getByEmail(email) {
        return await User.findOne({ email });
    }

    async getById(id) {
        return await User.findById(id).lean();
    }

    async create(data) {
        return await User.create(data);
    }

    async update(id, data) {
        return await User.findByIdAndUpdate(id, data, { new: true });
    }
}

module.exports = new UserDAO();

