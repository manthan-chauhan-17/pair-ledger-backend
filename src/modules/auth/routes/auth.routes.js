import express from "express";

import {
    register,
    login,
    refresh,
    logout,
    getMe
} from "../controllers/auth.controller.js";

import {
    registerSchema,
    loginSchema,
    refreshTokenSchema,
} from "../validations/auth.validation.js";

import { validate } from "../../../middlewares/validate.middleware.js";
import { authenticate } from "../../../middlewares/auth.middleware.js";

const router = express.Router();

router.post(
    "/register",
    validate(registerSchema),
    register
);

router.post(
    "/login",
    validate(loginSchema),
    login
);

router.post(
    "/logout",
    authenticate,
    validate(refreshTokenSchema),
    logout
);

router.post('/refresh', validate(refreshTokenSchema), refresh);

router.get(
    "/me",
    authenticate,
    getMe
);

export default router;