import express from "express";

import {
    createSpace,
    listMySpaces,
    getSpace,
    listMembers,
    updateSpace,
    getInvite,
    resetInvite,
    revokeInvite,
    previewInvite,
    joinSpace,
    listPendingRequests,
    approveRequest,
    declineRequest,
    listMyRequests,
    cancelMyRequest
} from "../controllers/space.controller.js";

import {
    createSpaceSchema,
    updateSpaceSchema,
    inviteCodeSchema,
    spaceIdParamSchema,
    spaceRequestParamSchema,
    requestIdParamSchema
} from "../validations/space.validation.js";

import { validate } from "../../../middlewares/validate.middleware.js";
import { authenticate } from "../../../middlewares/auth.middleware.js";
import { createRateLimiter } from "../../../middlewares/rateLimit.middleware.js";

const router = express.Router();

// Every space route needs a logged-in user.
router.use(authenticate);

// 6-char codes can be guessed, so limit lookups: 10 tries / 10 min / user.
const codeAttemptLimiter = createRateLimiter({
    windowMs: 10 * 60 * 1000,
    max: 10,
    message: "Too many invite code attempts. Try again in a few minutes."
});

// ---- Static paths first, before "/:spaceId" ----

router.post("/", validate(createSpaceSchema), createSpace);
router.get("/", listMySpaces);

router.post(
    "/join/preview",
    codeAttemptLimiter,
    validate(inviteCodeSchema),
    previewInvite
);

router.post(
    "/join",
    codeAttemptLimiter,
    validate(inviteCodeSchema),
    joinSpace
);

router.get("/requests/mine", listMyRequests);

router.delete(
    "/requests/:requestId",
    validate(requestIdParamSchema, "params"),
    cancelMyRequest
);

// ---- Per-space ----

router.get(
    "/:spaceId",
    validate(spaceIdParamSchema, "params"),
    getSpace
);

router.patch(
    "/:spaceId",
    validate(spaceIdParamSchema, "params"),
    validate(updateSpaceSchema),
    updateSpace
);

router.get(
    "/:spaceId/members",
    validate(spaceIdParamSchema, "params"),
    listMembers
);

router.get(
    "/:spaceId/invite",
    validate(spaceIdParamSchema, "params"),
    getInvite
);

router.post(
    "/:spaceId/invite/reset",
    validate(spaceIdParamSchema, "params"),
    resetInvite
);

router.post(
    "/:spaceId/invite/revoke",
    validate(spaceIdParamSchema, "params"),
    revokeInvite
);

router.get(
    "/:spaceId/requests",
    validate(spaceIdParamSchema, "params"),
    listPendingRequests
);

router.post(
    "/:spaceId/requests/:requestId/approve",
    validate(spaceRequestParamSchema, "params"),
    approveRequest
);

router.post(
    "/:spaceId/requests/:requestId/decline",
    validate(spaceRequestParamSchema, "params"),
    declineRequest
);

export default router;
