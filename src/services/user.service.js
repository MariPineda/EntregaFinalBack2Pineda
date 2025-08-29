const jwt = require('jsonwebtoken');
const userRepository = require('../repositories/user.repository');
const CartRepository = require('../repositories/cart.repository');
const UserDTO = require('../dtos/user.dto');
const { createHash, isValidPassword } = require('../utils/hash');
const { sendResetPasswordEmail } = require('../utils/mail');

class UserService {
    async registerUser(userData) {
        try {
            const existingUser = await userRepository.getByEmail(userData.email);
            if (existingUser) {
                throw new Error('Usuario ya registrado');
            }
            
            const hashedPassword = createHash(userData.password);

            const cart = await CartRepository.create();

            const newUser = await userRepository.create({
                ...userData,
                password: hashedPassword
            });

            return new UserDTO(newUser);
        } catch (error) {
            throw new Error(`Error registrando usuario: ${error.message}`);
        }
    }

    async login(email, password) {
        try {
            const user = await userRepository.getByEmail(email);
            if (!user || !isValidPassword(user, password)) {
                throw new Error('Credenciales incorrectas');
            }
            if (!user.cart) {
                const cart = await CartRepository.create();
                user.cart = cart._id;
                await userRepository.update(user._id, { cart: cart._id });
            }
            const token = jwt.sign({ user: new UserDTO(user) }, process.env.JWT_SECRET, { expiresIn: '1h' });
            return { token, user: new UserDTO(user) };
        } catch (error) {
            throw new Error(`Error en login: ${error.message}`);
        }
    }

    async getCurrentUser(userId) {
        try {
            const user = await userRepository.getById(userId);
            if (!user) throw new Error('Usuario no encontrado');
            return new UserDTO(user);
        } catch (error) {
            throw new Error(`Error obteniendo usuario: ${error.message}`);
        }
    }

    async requestPasswordReset(email) {
        try {
            const user = await userRepository.getByEmail(email);
            if (!user) throw new Error('Usuario no encontrado');

            const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

            await sendResetPasswordEmail(email, token);

            return { message: 'Correo de recuperación enviado' };
        } catch (error) {
            throw new Error(`Error al enviar correo de recuperación: ${error.message}`);
        }
    }

    async resetPassword(token, newPassword) {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await userRepository.getById(decoded.userId);
            if (!user) throw new Error('Usuario no encontrado');

            if (!newPassword || newPassword.length < 6) {
                throw new Error('La nueva contraseña debe tener al menos 6 caracteres');
            }

            const hashed = createHash(newPassword);
            await userRepository.update(user._id, { password: hashed });

            return { message: 'Contraseña actualizada con éxito' };
        } catch (error) {
            throw new Error(`Error al restablecer la contraseña: ${error.message}`);
        }
    }
}

module.exports = new UserService(); 

