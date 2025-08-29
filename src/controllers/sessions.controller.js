const userService = require('../services/user.service');

module.exports = {
    login: async (req, res) => {
        const { email, password } = req.body;

        try {
            const { token, user } = await userService.login(email, password);
            res.cookie('token', token, { httpOnly: true });
            res.json({ status: 'success', user });
        } catch (error) {
            res.status(401).json({ status: 'error', message: error.message });
        }
    }, 

    register: async (req, res) => {
        const { name, email, password } = req.body;
        try {
            const user = await userService.registerUser(req.body);
            res.status(201).json({ status: 'success', user });
        } catch (error) {
            res.status(400).json({ status: 'error', message: error.message });
        }
    },

    logout: (req, res) => {
        res.clearCookie('token');

        const wantsJSON = req.accepts(['html', 'json']) === 'json';

        if (wantsJSON) {
            return res.status(200).json({
                status: 'success',
                message: 'Sesión cerrada correctamente'
            });
        }

        res.redirect('/login');
    },

    current: async (req, res) => {
        try {
            const userDTO = await userService.getCurrentUser(req.user.id);
            res.json({ status: 'success', user: userDTO  });
        } catch (err) {
            res.status(500).json({ status: 'error', message: err.message });
        }
    }
};

