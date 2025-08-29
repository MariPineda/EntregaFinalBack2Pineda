const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const sendResetPasswordEmail = async (email, token) => {
    try {
        const resetLink = `${process.env.BASE_URL}/reset-password/${token}`;
        await transporter.sendMail({
            from: `"Ecommerce Soporte" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: "🔐 Recuperación de contraseña",
            html: `
                <h2>¿Olvidaste tu contraseña?</h2>
                <p>Haz clic en el botón para restablecerla. Este enlace es válido por 1 hora.</p>
                <a href="${resetLink}" style="display:inline-block;background:#007bff;color:white;padding:10px 20px;text-decoration:none;border-radius:5px;">Restablecer contraseña</a>
                <p>Si no solicitaste esto, puedes ignorar este correo.</p>
            `
        });
    } catch (err) {
        console.error('❌ Error al enviar el correo de recuperación:', err.message);
        throw new Error('No se pudo enviar el correo de recuperación');
    }
};

module.exports = { sendResetPasswordEmail };
