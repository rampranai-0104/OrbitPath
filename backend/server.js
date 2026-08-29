
const dotenv = require('dotenv');
dotenv.config();

const app = require('./app');
const connectdb = require('./src/config/db');

const PORT = process.env.PORT || 6677;

const startServer = async () => {
    try {
        await connectdb();

        app.listen(PORT, () => {
            console.log(`SERVER IS RUNNING SUCCESSFULLY ${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error.message);
        process.exit(1);
    }
};

startServer();