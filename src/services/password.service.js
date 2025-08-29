const jwt = require('jsonwebtoken');
const { createHash, isValidPassword } = require('../utils/hash');
const { sendResetPasswordEmail } = require('../utils/mail');
const passwordRepository = require('../repositories/password.repository');

const TOKEN_SECRET = process.env.RESET_PASSWORD_SECRET || 'fallbackSecret';
const TOKEN_EXPIRATION = '1h';

class PasswordService {
    async requestPasswordReset(email) {
        try {
            const user = await passwordRepository.findUserByEmail(email);
            if (!user) throw new Error('Usuario no encontrado');

            const token = jwt.sign({ email }, TOKEN_SECRET, { expiresIn: TOKEN_EXPIRATION });
            await sendResetPasswordEmail(email, token);
        } catch (error) {
            throw new Error('Error al solicitar recuperación de contraseña: ' + error.message);
        }
    }

    verifyResetToken(token) {
        try {
            return jwt.verify(token, TOKEN_SECRET);
        } catch (error) {
            throw new Error('Token inválido o expirado');
        }
    }

    async resetPassword(token, password, confirmPassword) {
        try {
            const decoded = this.verifyResetToken(token);

            const user = await passwordRepository.findUserByEmail(decoded.email);
            if (!user) throw new Error('Usuario no encontrado');

            if (password !== confirmPassword) {
                throw new Error('Las contraseñas no coinciden');
            }

            if (isValidPassword(user, password)) {
                throw new Error('La nueva contraseña no puede ser igual a la anterior');
            }

            const hashedPassword = createHash(password);
            await passwordRepository.changeUserPassword(decoded.email, hashedPassword);
        } catch (error) {
            throw new Error('Error al restablecer la contraseña: ' + error.message);
        }
    }
}

module.exports = new PasswordService();
