import Joi from "joi";

import { SPACE_TYPES } from "../models/space.model.js";

const objectId = Joi.string().hex().length(24).required();

export const createSpaceSchema = Joi.object({
    name: Joi.string().trim().min(2).max(40).required(),

    type: Joi.string()
        .valid(...SPACE_TYPES)
        .required(),

    // "How many people" on create step 2 (5+ sends the number picked).
    estimatedMembers: Joi.number().integer().min(2).max(100),

    requireApproval: Joi.boolean()
});

export const updateSpaceSchema = Joi.object({
    name: Joi.string().trim().min(2).max(40),
    requireApproval: Joi.boolean()
}).min(1);

// Accepts "K9V2X8" or "K9-V2X8". Service normalizes it.
export const inviteCodeSchema = Joi.object({
    code: Joi.string().trim().min(1).max(20).required()
});

export const spaceIdParamSchema = Joi.object({
    spaceId: objectId
});

export const spaceRequestParamSchema = Joi.object({
    spaceId: objectId,
    requestId: objectId
});

export const requestIdParamSchema = Joi.object({
    requestId: objectId
});
