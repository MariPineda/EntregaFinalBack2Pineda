const passport = require('passport');

function sendErrorResponse(req, res, statusCode, error, message) {
    const acceptsHTML = req.headers.accept?.includes('text/html');
    if (acceptsHTML) {
        if (statusCode === 401) return res.redirect('/login');
        if (statusCode === 403) return res.status(403).render('unauthorized');
        return res.status(statusCode).render('error', { error, message });
    } else {
        return res.status(statusCode).json({ error, message });
    }
}

const isAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== "admin") {
        return sendErrorResponse(
            req,
            res,
            403,
            "No tiene privilegios suficientes",
            "Acceso denegado. Solo administradores pueden realizar esta acción."
        );
    }
    next();
};

const auth = (permisos = []) => {
    return (req, res, next) => {
        if (!Array.isArray(permisos)) {
            return sendErrorResponse(
                req,
                res,
                500,
                "Problemas con los permisos de la ruta",
                "Los permisos deben ser un array."
            );
        }

        permisos = permisos.map(p => p.toLowerCase());

        if (permisos.includes("public")) return next();

        if (!req.user || !req.user.role) {
            return sendErrorResponse(
                req,
                res,
                401,
                "No existen usuarios autenticados",
                "Se requiere autenticación para acceder a esta ruta."
            );
        }

        if (!permisos.includes(req.user.role.toLowerCase())) {
            return sendErrorResponse(
                req,
                res,
                403,
                "No tiene privilegios suficientes para acceder al recurso solicitado",
                `El rol ${req.user.role} no tiene acceso a este recurso.`
            );
        }

        next();
    };
};

const requireAuth = (req, res, next) => {
    passport.authenticate('jwt', { session: false }, (err, user, info) => {
        if (err || !user) {
            return sendErrorResponse(
                req,
                res,
                401,
                "No autenticado",
                "Se requiere autenticación para acceder a este recurso."
            );
        }

        req.user = user;
        next();
    })(req, res, next);
};

module.exports = {
    isAdmin,
    auth,
    requireAuth
};

