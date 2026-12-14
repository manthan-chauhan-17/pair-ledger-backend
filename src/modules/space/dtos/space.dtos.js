// DTOs control exactly what the Flutter app can see.

import { INVITE_STATUS } from "../models/space.model.js";

const idOf = (value) => (value?._id ?? value).toString();

export const inviteResponseDTO = (invite) => {
    const expired =
        invite.status === INVITE_STATUS.ACTIVE &&
        invite.expiresAt.getTime() <= Date.now();

    return {
        code: invite.code,
        status: expired ? "expired" : invite.status, // active | expired | revoked
        expiresAt: invite.expiresAt,
        generatedAt: invite.generatedAt
    };
};

export const memberResponseDTO = (membership) => {
    return {
        userId: idOf(membership.userId),
        name: membership.userId?.name ?? null,
        role: membership.role,
        joinedAt: membership.joinedAt
    };
};

export const spaceSummaryDTO = (space, { role, memberCount } = {}) => {
    return {
        id: space._id.toString(),
        name: space.name,
        type: space.type,
        currency: space.currency,
        splitType: space.splitType,
        estimatedMembers: space.estimatedMembers,
        requireApproval: space.requireApproval,
        role,
        memberCount,
        createdAt: space.createdAt
    };
};

// Invite + pendingRequestCount only for the owner.
export const spaceDetailDTO = (
    space,
    { role, members, pendingRequestCount }
) => {
    const dto = {
        ...spaceSummaryDTO(space, { role, memberCount: members.length }),
        members: members.map(memberResponseDTO)
    };

    if (role === "owner") {
        dto.invite = inviteResponseDTO(space.invite);
        dto.pendingRequestCount = pendingRequestCount;
    }

    return dto;
};

// What someone sees after typing a code, before joining.
export const invitePreviewDTO = (
    space,
    { members, alreadyMember, hasPendingRequest }
) => {
    return {
        space: {
            id: space._id.toString(),
            name: space.name,
            type: space.type,
            requireApproval: space.requireApproval,
            memberCount: members.length,
            members: members.map((m) => ({
                name: m.userId?.name ?? null,
                role: m.role
            }))
        },
        alreadyMember,
        hasPendingRequest
    };
};

// Owner view of a pending request.
export const requestResponseDTO = (request) => {
    return {
        id: request._id.toString(),
        status: request.status,
        user: {
            id: idOf(request.userId),
            name: request.userId?.name ?? null
        },
        requestedAt: request.createdAt
    };
};

// Requester view of own request.
export const myRequestResponseDTO = (request) => {
    return {
        id: request._id.toString(),
        status: request.status,
        space: {
            id: idOf(request.spaceId),
            name: request.spaceId?.name ?? null,
            type: request.spaceId?.type ?? null
        },
        requestedAt: request.createdAt
    };
};
