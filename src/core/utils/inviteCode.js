import { randomInt } from "crypto";

// No 0/O/1/I so codes are easy to read and type.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export const INVITE_CODE_LENGTH = 6;

export const generateInviteCode = () => {
    let code = "";

    for (let i = 0; i < INVITE_CODE_LENGTH; i++) {
        code += ALPHABET[randomInt(ALPHABET.length)];
    }

    return code;
};

// "k9-v2x8", " K9V2X8 " -> "K9V2X8"
export const normalizeInviteCode = (input = "") => {
    return String(input)
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "");
};
