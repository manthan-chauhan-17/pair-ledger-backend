// DTO stands for Data Transfer Object.
// Its purpose is to control which user information is exposed outside the application.

export const userResponseDTO = (user) => {
    return {

        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt

    };
};

export const authResponseDTO = (user, accessToken, refreshToken) => {
    return {
        user: userResponseDTO(user),
        token: {
            accessToken,
            refreshToken
        }
    };
};