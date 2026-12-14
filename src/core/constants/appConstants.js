const appConstant = Object.freeze({
    API_PREFIX: "/api/v1",

    HTTP_STATUS: {
        OK: 200,
        CREATED: 201,
        NO_CONTENT: 204,
        BAD_REQUEST: 400,
        UNAUTHORIZED: 401,
        FORBIDDEN: 403,
        NOT_FOUND: 404,
        CONFLICT: 409,
        INTERNAL_SERVER_ERROR: 500
    },

    USER_ROLES: {
        USER: "user",
        ADMIN: "admin"
    },

    TOKEN_TYPES: {
        ACCESS: "access",
        REFRESH: "refresh"
    },

    DEFAULT_PAGINATION: {
        PAGE: 1,
        LIMIT: 10,
        MAX_LIMIT: 100
    }
});

export default appConstant;