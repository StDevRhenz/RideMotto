import bcrypt from "bcryptjs";

export const comparePasswords = async (plainPassword: string, hashedPassword: string): Promise<boolean> => {
    const isMatch = await bcrypt.compare(plainPassword, hashedPassword);
    return isMatch;
}

export const hashPassword = async (plainPassword: string): Promise<string> => {
    const hashed = await bcrypt.hash(plainPassword, 10);
    return hashed;
}