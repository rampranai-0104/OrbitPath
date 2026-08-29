const jwt = require("jsonwebtoken");
const config = require("../config/config");

const generateToken = (userId, role) => {
    return jwt.sign(
        { id: userId, role },
        config.JWT_SECRET,
        { expiresIn: "30d" }
    );
};

module.exports = generateToken;
