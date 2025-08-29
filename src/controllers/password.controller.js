const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { createHash, isValidPassword } = require('../utils/hash');
const { sendResetPasswordEmail } = require('../utils/mail');

const TOKEN_SECRET = process.env.RESET_PASSWORD_SECRET || 'fallbackSecret';
const TOKEN_EXPIRATION = '1h';

module.exports = {
    renderForgotPassword: (req, res) => {
        res.render('forgotPassword');
    },

    forgotPassword: async (req, res) => {
        const { email } = req.body;

        try {
            const user = await User.findOne({ email });
            if (!user) return res.status(404).render('forgotPassword', { error: 'Usuario no encontrado' });

            const token = jwt.sign({ email }, TOKEN_SECRET, { expiresIn: TOKEN_EXPIRATION });
            await sendResetPasswordEmail(email, token);

            res.render('forgotPassword', { success: 'Correo enviado con instrucciones' });
        } catch (err) {
            console.error('❌ Error al solicitar recuperación de contraseña:', err);
            res.status(500).render('forgotPassword', { error: 'Error interno del servidor' });
        }
    },

    getResetPassword: (req, res) => {
        const { token } = req.params;

        try {
            jwt.verify(token, TOKEN_SECRET);
            res.render('resetPassword', { token });
        } catch (err) {
            res.status(400).render('resetPassword', { error: 'Token inválido o expirado' });
        }
    },

    resetPassword: async (req, res) => {
        const { token } = req.params;
        const { password, confirmPassword } = req.body;

        try {
            const decoded = jwt.verify(token, TOKEN_SECRET);
            const user = await User.findOne({ email: decoded.email });

            if (!user) return res.status(404).send('Usuario no encontrado');

            if (password !== confirmPassword) {
                return res.render('resetPassword', {
                    token,
                    email: decoded.email,
                    error: 'Las contraseñas no coinciden'
                });
            }

            const samePassword = isValidPassword(user, password);
            if (samePassword) {
                return res.render('resetPassword', { token, error: 'La nueva contraseña no puede ser igual a la anterior' });
            }

            user.password = createHash(password);
            await user.save();

            res.render('login', { success: 'Contraseña restablecida con éxito. Inicia sesión.' });
        } catch (err) {
            console.error('❌ Error al restablecer contraseña:', err);
            res.status(400).render('resetPassword', { error: 'Token inválido o expirado' });
        }
    }
};
