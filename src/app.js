import express from "express";
import cors from "cors";

import env from "./config/env.js";
import appConstant from "./core/constants/appConstants.js";

// Routes
import authRoutes from "./modules/auth/routes/auth.routes.js";
import spaceRoutes from "./modules/space/routes/space.routes.js";

// Middlewares
import notFoundMiddleware from "./middlewares/notFound.middleware.js";
import errorMiddleware from "./middlewares/error.middleware.js";

const app = express();

// Security and basic configuration
app.disable("x-powered-by");

// Global middlewares
app.use(
    cors({
        origin: env.CLIENT_URL === "*"
            ? "*"
            : env.CLIENT_URL
    })
);

// It parses incoming JSON request bodies.
app.use(express.json({ limit: "10mb" }));

app.use(express.urlencoded({ extended: true }));

// Health check
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Server is healthy"
    });
});

// API routes
app.use(
    `${appConstant.API_PREFIX}/auth`,
    authRoutes
);

app.use(
    `${appConstant.API_PREFIX}/spaces`,
    spaceRoutes
);

// Handle unknown routes
app.use(notFoundMiddleware);

// Centralized error handling (always last)
app.use(errorMiddleware);

export default app;