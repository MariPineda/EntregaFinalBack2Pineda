const bcrypt = require('bcrypt');

const createHash = password => bcrypt.hashSync(password, bcrypt.genSaltSync(10));
const isValidPassword = (user, password) => {
    try {
        return bcrypt.compareSync(password, user.password);
    } catch (err) {
        console.error('❌ Error al comparar contraseñas', err);
        return false;
    }
};

module.exports = { createHash, isValidPassword };
