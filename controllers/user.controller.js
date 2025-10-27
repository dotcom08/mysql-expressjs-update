import { getDB } from "../config/database.js";
import PasswordHelper from "../helpers/PasswordHelper.js";


export const getAllUsers = async (req, res) => {
    try {
        const db = getDB();
        const [rows] = await db.execute('SELECT * FROM users');
        res.status(200).json({
            success : true,
            data : rows
        })
        
    } catch (error) {
        console.log("Error during fetching data (users)");
        res.status(500).json({
            success : false,
            message : "Error fetching users",
            error : error.message
        })
        
        
    }
};

export const getUsersByName = async (req, res) =>{
    try {
        const db = getDB();
        const {name} = req.query;

        if(!name){
            return res.status(400).json({
                success : false,
                message : "Parameter 'name' is required"
            })
        }

        const [rows] = await db.execute("SELECT * FROM users WHERE lastname LIKE ?", [`%${name}%`]);
        res.status(200).json({
            success : true,
            count : rows.length,
            data : rows,
            message : `Found ${rows.length} users with the name containing "${name}"`
        })
        
    } catch (error) {
        console.log("Error filtering users by name", error.message);
        res.status(500).json({
            success : false,
            message : "Error filtering users by name",
            error : error.message
        })
    }
}


export const getUsersByEmail = async (req, res) =>{
    try {
        const db = getDB();
        const {email} = req.query;

        if(!email){
            return res.status(400).json({
                success : false,
                message : "Parameter 'email' is required"
            })
        }

        const [rows] = await db.execute("SELECT * FROM users WHERE email LIKE ?", [`%${email}%`]);
        res.status(200).json({
            success : true,
            count : rows.length,
            data : rows,
            message : `Found ${rows.length} users with the email containing "${email}"`
        })
        
    } catch (error) {
        console.log("Error filtering users by email", error.message);
        res.status(500).json({
            success : false,
            message : "Error filtering users by email",
            error : error.message
        })
    }
}
export const getUserById = async (req, res) => {
    try {
        const db = getDB();
        const userId = req.params.id;

        // ID validation
        if (!userId || isNaN(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        const [rows] = await db.execute('SELECT * FROM users WHERE id = ?', [userId]);

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

  
        res.status(200).json({
            success: true,
            data: rows[0]
        });
    } catch (error) {
        console.log("Error during fetching user by ID :", error.message);
        res.status(500).json({
            success : false,
            message : "Error fetching user",
            error : error.message
        });
        
    }
};

export const createUser = async (req, res) =>{
    try {
        const db = getDB();
        const { username, email, password, bio, date_of_birth, location} = req.body;

        if(!username ||!email ||!password ||!bio ||!date_of_birth ||!location){
            return res.status(400).json({
                success : false,
                message : "All field are required"
            })
        }
        //email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Invalid email format"
            });
        }

        //password validation
        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters long"
            });
        }
        //check user exists
        const [existingUsers] = await db.execute(
            "SELECT id FROM users WHERE username = ? OR email = ?",
            [username, email]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Username or email already exists"
            });
        }


        //hash password
        const hashedPassword = await PasswordHelper.hashPassword(password);

        const [result] = await db.execute(
            // sql query
            "INSERT INTO users (username, email, bio, date_of_birth, password_hash, location) VALUES (?, ?, ?, ?, ?, ?)",[username, email, bio, date_of_birth, hashedPassword, location]
        );

        res.status(201).json({
            success : true,
            message : "User created successfully",
            data : {
                userID : result.insertId,
                username : username,
                email : email
            }
        })
        
    } catch (error) {
        console.log("Error creating user", error.message);
        res.status(500).json({
            success : false,
            message : "Error creating user",
            error : error.message
        })
    }
};


export const updateUser = async (req, res) =>{
    try {
        const db = getDB();
        const userId = req.params.id;
        const {username, email, bio} = req.body;

        const [result] = await db.execute(
            "UPDATE users SET username = ?, email = ?, bio = ? WHERE id = ?",
            [username,  email, bio, userId]
        );

        if(result.affectedRows === 0){
            return res.status(404).json({
                success : false,
                message : "User not found"
            })
        }

        res.status(200).json({
            success : true,
            message : "User updated successfully"
            
        })
        
    } catch (error) {
        console.log("Error updating user", error.message);
        res.status(500).json({
            success : false,
            message : "Error updating user",
            error : error.message
        })
    }
};

export const deleteUser = async (req, res) =>{
    try {
        const db = getDB();
        const userId = req.params.id;

        const [result] = await db.execute(
            "DELETE FROM users WHERE id = ?",
            [userId]
        );

        if(result.affectedRows === 0){
            return res.status(404).json({
                success : false,
                message : "User not found"
            })
        }

        res.status(200).json({
            success : true,
            message : "User deleted successfully"
            
        })
    } catch (error) {
        console.log("Error deleting user", error.message);
        res.status(500).json({
            success : false,
            message : "Error deleting user",
            error : error.message
        })
    }
};






