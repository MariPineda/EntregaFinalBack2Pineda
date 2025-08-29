const express = require('express');
const router = express.Router();
const controller = require('../controllers/password.controller');

router.get('/forgot-password', controller.renderForgotPassword); 
router.post('/forgot-password', controller.forgotPassword); 

router.get('/reset-password/:token', controller.getResetPassword); 
router.post('/reset-password/:token', controller.resetPassword); 

const passwordService = require('../services/password.service');
const passwordDTO = require('../dtos/password.dto');

// Solicitud de recuperación (envía correo con link)
router.post('/api/password/forgot', async (req, res) => {
    const { email } = req.body;

    try {
        await passwordService.requestPasswordReset(email);
        res.json(passwordDTO.success('Correo enviado con instrucciones'));
    } catch (err) {
        res.status(400).json(passwordDTO.error(err.message));
    }
});

// Restablecer contraseña
router.post('/api/password/reset/:token', async (req, res) => {
    const { token } = req.params;
    const { password, confirmPassword } = req.body;

    try {
        await passwordService.resetPassword(token, password, confirmPassword);
        res.json(passwordDTO.success('Contraseña restablecida con éxito'));
    } catch (err) {
        res.status(400).json(passwordDTO.error(err.message));
    }
});

module.exports = router;
