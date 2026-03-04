const { validationResult } = require('express-validator');

/**
 * Middleware pour valider les résultats de express-validator
 */
const validate = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        const formattedErrors = errors.array().map(err => ({
            field: err.path,
            message: err.msg,
            value: err.value
        }));

        return res.status(400).json({
            success: false,
            message: 'Erreurs de validation',
            errors: formattedErrors
        });
    }

    next();
};

module.exports = { validate };
