import bcrypt from "bcrypt";

export default class PasswordHelper {

    static async hashPassword(password){
        try {
            const salt = 12;
            return await bcrypt.hash(password, salt);
            
        } catch (error) {
            throw new Error("Error hashing password")
        }

    }

    static async verifyPassword(password, hashedPassword){
        try {
            return await bcrypt.compare(password, hashedPassword);
        } catch (error) {
            throw new Error("Error verifying password")
        }
        
    }
}