const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./src/models/User');

const run = async () => {
    await mongoose.connect(process.env.MONGO_URI);
    const user = await User.findOne({ role: 'student' });
    if (!user) {
        console.log("No student found");
    } else {
        const token = jwt.sign(
            { id: user._id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '30d' }
        );
        console.log("TOKEN=" + token);
        console.log("USER=" + user.email);
    }
    process.exit(0);
};
run();
