const crypto = require('crypto');
const User = require('../models/User');
const { hashPassword } = require('../utils/passwordHasher');

const generateActivationToken = () => {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
    const hours = parseInt(process.env.ACTIVATION_TOKEN_EXPIRE_HOURS || '24', 10);
    const expiresAt = new Date(Date.now() + hours * 60 * 60 * 1000);

    return {
        rawToken,
        hashedToken,
        expiresAt
    };
};

const verifyActivationToken = async (rawToken) => {
    if (!rawToken) return null;

    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

    const user = await User.findOne({
        activationToken: hashedToken,
        activationExpires: { $gt: Date.now() }
    }).select('+activationToken +activationExpires');

    return user;
};

const activateUserAccount = async (user, newPassword) => {
    const hashedPassword = await hashPassword(newPassword);

    user.password = hashedPassword;
    user.accountStatus = 'active';
    user.isActive = true;
    user.activationToken = undefined;
    user.activationExpires = undefined;

    await user.save();
    return user;
};

module.exports = {
    generateActivationToken,
    verifyActivationToken,
    activateUserAccount
};
