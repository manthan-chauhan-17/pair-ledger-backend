import * as spaceRepository from "../repositories/space.repository.js";

import { INVITE_STATUS } from "../models/space.model.js";
import { MEMBER_ROLES } from "../models/membership.model.js";
import { REQUEST_STATUS } from "../models/joinRequest.model.js";

import {
    generateInviteCode,
    normalizeInviteCode,
    INVITE_CODE_LENGTH
} from "../../../core/utils/inviteCode.js";

import ApiError from "../../../core/errors/ApiError.js";
import errorCodes from "../../../core/errors/errorCodes.js";

import {
    spaceSummaryDTO,
    spaceDetailDTO,
    inviteResponseDTO,
    invitePreviewDTO,
    memberResponseDTO,
    requestResponseDTO,
    myRequestResponseDTO
} from "../dtos/space.dtos.js";

const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

// ---------- helpers ----------

const buildInvite = async () => {
    for (let attempt = 0; attempt < 5; attempt++) {
        const code = generateInviteCode();

        if (!(await spaceRepository.inviteCodeExists(code))) {
            return {
                code,
                status: INVITE_STATUS.ACTIVE,
                expiresAt: new Date(Date.now() + INVITE_TTL_MS),
                generatedAt: new Date()
            };
        }
    }

    throw new ApiError(
        500,
        "Could not generate invite code. Try again.",
        errorCodes.INTERNAL_SERVER_ERROR
    );
};

// Non-members get 404, so a space id never leaks to outsiders.
const requireMember = async (spaceId, userId) => {
    const membership = await spaceRepository.findActiveMembership(
        spaceId,
        userId
    );

    if (!membership) {
        throw new ApiError(
            404,
            "Space not found",
            errorCodes.SPACE_NOT_FOUND
        );
    }

    return membership;
};

const requireOwner = async (spaceId, userId) => {
    const membership = await requireMember(spaceId, userId);

    if (membership.role !== MEMBER_ROLES.OWNER) {
        throw new ApiError(
            403,
            "Only the space owner can do this",
            errorCodes.FORBIDDEN
        );
    }

    return membership;
};

const loadSpace = async (spaceId) => {
    const space = await spaceRepository.findSpaceById(spaceId);

    if (!space || space.status !== "active") {
        throw new ApiError(
            404,
            "Space not found",
            errorCodes.SPACE_NOT_FOUND
        );
    }

    return space;
};

// Resolve a typed code to a usable space, or throw the matching error.
const resolveInvite = async (rawCode) => {
    const code = normalizeInviteCode(rawCode);

    const space =
        code.length === INVITE_CODE_LENGTH
            ? await spaceRepository.findSpaceByInviteCode(code)
            : null;

    if (!space || space.status !== "active") {
        throw new ApiError(
            404,
            "Invalid invite code",
            errorCodes.INVITE_INVALID
        );
    }

    if (space.invite.status === INVITE_STATUS.REVOKED) {
        throw new ApiError(
            410,
            "This invite code has been revoked",
            errorCodes.INVITE_REVOKED
        );
    }

    if (space.invite.expiresAt.getTime() <= Date.now()) {
        throw new ApiError(
            410,
            "This invite code has expired",
            errorCodes.INVITE_EXPIRED
        );
    }

    return space;
};

// Approval turns off by itself once the expected number of people joined.
const disableApprovalIfFull = async (space) => {
    if (!space.requireApproval || !space.estimatedMembers) return;

    const count = await spaceRepository.countActiveMembers(space._id);

    if (count >= space.estimatedMembers) {
        await spaceRepository.updateSpace(space._id, {
            requireApproval: false
        });
    }
};

// ---------- create / read ----------

export const createSpace = async (userId, data) => {
    const estimatedMembers =
        data.estimatedMembers ?? (data.type === "couple" ? 2 : null);

    const space = await spaceRepository.createSpace({
        name: data.name,
        type: data.type,
        estimatedMembers,
        requireApproval: data.requireApproval ?? true,
        ownerId: userId,
        invite: await buildInvite()
    });

    try {
        await spaceRepository.createMembership({
            spaceId: space._id,
            userId,
            role: MEMBER_ROLES.OWNER
        });
    } catch (error) {
        // No half-created space without an owner.
        await spaceRepository.deleteSpace(space._id);
        throw error;
    }

    return spaceDetailDTO(space, {
        role: MEMBER_ROLES.OWNER,
        members: await spaceRepository.findActiveMembersBySpace(space._id),
        pendingRequestCount: 0
    });
};

export const listMySpaces = async (userId) => {
    const memberships =
        await spaceRepository.findActiveMembershipsByUser(userId);

    const active = memberships.filter(
        (m) => m.spaceId && m.spaceId.status === "active"
    );

    return await Promise.all(
        active.map(async (m) =>
            spaceSummaryDTO(m.spaceId, {
                role: m.role,
                memberCount: await spaceRepository.countActiveMembers(
                    m.spaceId._id
                )
            })
        )
    );
};

export const getSpace = async (userId, spaceId) => {
    const membership = await requireMember(spaceId, userId);
    const space = await loadSpace(spaceId);

    const members = await spaceRepository.findActiveMembersBySpace(spaceId);

    const pendingRequestCount =
        membership.role === MEMBER_ROLES.OWNER
            ? await spaceRepository.countPendingRequests(spaceId)
            : 0;

    return spaceDetailDTO(space, {
        role: membership.role,
        members,
        pendingRequestCount
    });
};

export const listMembers = async (userId, spaceId) => {
    await requireMember(spaceId, userId);

    const members = await spaceRepository.findActiveMembersBySpace(spaceId);

    return members.map(memberResponseDTO);
};

export const updateSpace = async (userId, spaceId, data) => {
    await requireOwner(spaceId, userId);
    await loadSpace(spaceId);

    const space = await spaceRepository.updateSpace(spaceId, data);
    const members = await spaceRepository.findActiveMembersBySpace(spaceId);

    return spaceDetailDTO(space, {
        role: MEMBER_ROLES.OWNER,
        members,
        pendingRequestCount: await spaceRepository.countPendingRequests(
            spaceId
        )
    });
};

// ---------- invite (owner) ----------

export const getInvite = async (userId, spaceId) => {
    await requireOwner(spaceId, userId);
    const space = await loadSpace(spaceId);

    return inviteResponseDTO(space.invite);
};

// Reset = brand new code + fresh 7 days. Also re-activates a revoked invite.
export const resetInvite = async (userId, spaceId) => {
    await requireOwner(spaceId, userId);
    await loadSpace(spaceId);

    const space = await spaceRepository.updateSpace(spaceId, {
        invite: await buildInvite()
    });

    return inviteResponseDTO(space.invite);
};

export const revokeInvite = async (userId, spaceId) => {
    await requireOwner(spaceId, userId);
    await loadSpace(spaceId);

    const space = await spaceRepository.updateSpace(spaceId, {
        "invite.status": INVITE_STATUS.REVOKED
    });

    return inviteResponseDTO(space.invite);
};

// ---------- join (any logged-in user) ----------

export const previewInvite = async (userId, rawCode) => {
    const space = await resolveInvite(rawCode);

    const [members, membership, pending] = await Promise.all([
        spaceRepository.findActiveMembersBySpace(space._id),
        spaceRepository.findActiveMembership(space._id, userId),
        spaceRepository.findPendingRequest(space._id, userId)
    ]);

    return invitePreviewDTO(space, {
        members,
        alreadyMember: Boolean(membership),
        hasPendingRequest: Boolean(pending)
    });
};

export const joinSpace = async (userId, rawCode) => {
    const space = await resolveInvite(rawCode);

    if (await spaceRepository.findActiveMembership(space._id, userId)) {
        throw new ApiError(
            409,
            "You are already a member of this space",
            errorCodes.ALREADY_MEMBER
        );
    }

    // Approval on -> create request, owner decides.
    if (space.requireApproval) {
        if (await spaceRepository.findPendingRequest(space._id, userId)) {
            throw new ApiError(
                409,
                "You already have a pending request for this space",
                errorCodes.REQUEST_ALREADY_PENDING
            );
        }

        let request;

        try {
            request = await spaceRepository.createJoinRequest({
                spaceId: space._id,
                userId
            });
        } catch (error) {
            // Lost a race with a double tap; partial unique index fired.
            if (error.code === 11000) {
                throw new ApiError(
                    409,
                    "You already have a pending request for this space",
                    errorCodes.REQUEST_ALREADY_PENDING
                );
            }

            throw error;
        }

        return {
            status: "pending",
            request: {
                id: request._id.toString(),
                status: request.status,
                requestedAt: request.createdAt
            },
            space: { id: space._id.toString(), name: space.name }
        };
    }

    // Approval off -> join straight away. Upsert keeps this retry-safe.
    await spaceRepository.upsertActiveMembership(
        space._id,
        userId,
        MEMBER_ROLES.MEMBER
    );

    await disableApprovalIfFull(space);

    return {
        status: "joined",
        space: { id: space._id.toString(), name: space.name }
    };
};

// ---------- requests ----------

export const listPendingRequests = async (userId, spaceId) => {
    await requireOwner(spaceId, userId);

    const requests =
        await spaceRepository.findPendingRequestsBySpace(spaceId);

    return requests.map(requestResponseDTO);
};

const loadRequestForOwner = async (userId, spaceId, requestId) => {
    await requireOwner(spaceId, userId);

    const request = await spaceRepository.findRequestById(requestId);

    if (!request || request.spaceId.toString() !== spaceId) {
        throw new ApiError(
            404,
            "Join request not found",
            errorCodes.REQUEST_NOT_FOUND
        );
    }

    return request;
};

const alreadyResolvedError = () =>
    new ApiError(
        409,
        "This request was already handled",
        errorCodes.REQUEST_ALREADY_RESOLVED
    );

export const approveRequest = async (userId, spaceId, requestId) => {
    const request = await loadRequestForOwner(userId, spaceId, requestId);
    const space = await loadSpace(spaceId);

    const resolved = await spaceRepository.resolvePendingRequest(
        { _id: request._id },
        REQUEST_STATUS.APPROVED,
        userId
    );

    if (!resolved) throw alreadyResolvedError();

    await spaceRepository.upsertActiveMembership(
        spaceId,
        request.userId,
        MEMBER_ROLES.MEMBER
    );

    await disableApprovalIfFull(space);

    const members = await spaceRepository.findActiveMembersBySpace(spaceId);

    return {
        requestId: resolved._id.toString(),
        status: resolved.status,
        members: members.map(memberResponseDTO)
    };
};

export const declineRequest = async (userId, spaceId, requestId) => {
    const request = await loadRequestForOwner(userId, spaceId, requestId);

    const resolved = await spaceRepository.resolvePendingRequest(
        { _id: request._id },
        REQUEST_STATUS.DECLINED,
        userId
    );

    if (!resolved) throw alreadyResolvedError();

    return {
        requestId: resolved._id.toString(),
        status: resolved.status
    };
};

// Requester side: "Request sent" screen polls this.
export const listMyRequests = async (userId) => {
    const requests =
        await spaceRepository.findPendingRequestsByUser(userId);

    return requests.map(myRequestResponseDTO);
};

export const cancelMyRequest = async (userId, requestId) => {
    const resolved = await spaceRepository.resolvePendingRequest(
        { _id: requestId, userId },
        REQUEST_STATUS.CANCELLED,
        userId
    );

    if (!resolved) {
        throw new ApiError(
            404,
            "Pending join request not found",
            errorCodes.REQUEST_NOT_FOUND
        );
    }

    return {
        requestId: resolved._id.toString(),
        status: resolved.status
    };
};
