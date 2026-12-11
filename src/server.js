import app from './app.js';
import env from './config/env.js';

import connectDatabase from "./infrastructure/database/mongoose.connection.js";

const startServer = async () => {
    try {

        // Step 1: Connect to MongoDB
        await connectDatabase();

        // Step 2: Start Express server
        const server = app.listen(env.PORT, () => {
            console.log(
                `Server running on http://localhost:${env.PORT}`
            );

            console.log(
                `Environment: ${env.NODE_ENV}`
            );
        });

        // Handle unexpected server errors
        server.on("error", (error) => {
            console.error("HTTP Server Error:", error);
            process.exit(1);
        });

    } catch (error) {

        console.error(
            "Application startup failed:",
            error.message
        );

        process.exit(1);
    }
};

startServer();