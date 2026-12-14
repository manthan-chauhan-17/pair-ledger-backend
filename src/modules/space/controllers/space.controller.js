import * as spaceService from "../services/space.service.js";

import ApiResponse from "../../../core/utils/ApiResponse.js";
import asyncHandler from "../../../core/utils/asyncHandler.js";
import appConstant from "../../../core/constants/appConstants.js";

const { OK, CREATED } = appConstant.HTTP_STATUS;

const send = (res, status, message, data) =>
    res.status(status).json(new ApiResponse(status, message, data));

// CREATE / READ

export const createSpace = asyncHandler(async (req, res) => {
    const data = await spaceService.createSpace(req.user.id, req.body);
    return send(res, CREATED, "Space created successfully", data);
});

export const listMySpaces = asyncHandler(async (req, res) => {
    const data = await spaceService.listMySpaces(req.user.id);
    return send(res, OK, "Spaces fetched successfully", data);
});

export const getSpace = asyncHandler(async (req, res) => {
    const data = await spaceService.getSpace(
        req.user.id,
        req.params.spaceId
    );
    return send(res, OK, "Space fetched successfully", data);
});

export const listMembers = asyncHandler(async (req, res) => {
    const data = await spaceService.listMembers(
        req.user.id,
        req.params.spaceId
    );
    return send(res, OK, "Members fetched successfully", data);
});

export const updateSpace = asyncHandler(async (req, res) => {
    const data = await spaceService.updateSpace(
        req.user.id,
        req.params.spaceId,
        req.body
    );
    return send(res, OK, "Space updated successfully", data);
});

// INVITE (owner)

export const getInvite = asyncHandler(async (req, res) => {
    const data = await spaceService.getInvite(
        req.user.id,
        req.params.spaceId
    );
    return send(res, OK, "Invite fetched successfully", data);
});

export const resetInvite = asyncHandler(async (req, res) => {
    const data = await spaceService.resetInvite(
        req.user.id,
        req.params.spaceId
    );
    return send(res, OK, "Invite code reset successfully", data);
});

export const revokeInvite = asyncHandler(async (req, res) => {
    const data = await spaceService.revokeInvite(
        req.user.id,
        req.params.spaceId
    );
    return send(res, OK, "Invite code revoked successfully", data);
});

// JOIN

export const previewInvite = asyncHandler(async (req, res) => {
    const data = await spaceService.previewInvite(
        req.user.id,
        req.body.code
    );
    return send(res, OK, "Invite preview fetched successfully", data);
});

export const joinSpace = asyncHandler(async (req, res) => {
    const data = await spaceService.joinSpace(req.user.id, req.body.code);

    const message =
        data.status === "pending"
            ? "Join request sent"
            : "Joined space successfully";

    return send(res, data.status === "pending" ? CREATED : OK, message, data);
});

// REQUESTS

export const listPendingRequests = asyncHandler(async (req, res) => {
    const data = await spaceService.listPendingRequests(
        req.user.id,
        req.params.spaceId
    );
    return send(res, OK, "Join requests fetched successfully", data);
});

export const approveRequest = asyncHandler(async (req, res) => {
    const data = await spaceService.approveRequest(
        req.user.id,
        req.params.spaceId,
        req.params.requestId
    );
    return send(res, OK, "Join request approved", data);
});

export const declineRequest = asyncHandler(async (req, res) => {
    const data = await spaceService.declineRequest(
        req.user.id,
        req.params.spaceId,
        req.params.requestId
    );
    return send(res, OK, "Join request declined", data);
});

export const listMyRequests = asyncHandler(async (req, res) => {
    const data = await spaceService.listMyRequests(req.user.id);
    return send(res, OK, "Your join requests fetched successfully", data);
});

export const cancelMyRequest = asyncHandler(async (req, res) => {
    const data = await spaceService.cancelMyRequest(
        req.user.id,
        req.params.requestId
    );
    return send(res, OK, "Join request cancelled", data);
});
