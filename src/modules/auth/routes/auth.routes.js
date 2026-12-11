import express from "express";

import {
    register,
    login,
    logout,
    getMe
} from "../controllers/auth.controller.js";

import {
    registerSchema,
    loginSchema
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
    logout
);

router.get(
    "/me",
    authenticate,
    getMe
);

export default router;