class PasswordDTO {
    success(message) {
        return {
            status: 'success',
            message
        };
    }

    error(message) {
        return {
            status: 'error',
            message
        };
    }
}

module.exports = new PasswordDTO();
