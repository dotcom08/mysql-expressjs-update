import { getDB } from "../config/database.js";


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

        // Validation de l'ID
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

        // ✅ MANQUANT : Réponse en cas de succès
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
        const {firstname, lastname, email, language_id} = req.body;

        if(!firstname ||!lastname ||!email ||!language_id){
            return res.status(400).json({
                success : false,
                message : "All field are required"
            })
        }

        const [result] = await db.execute(
            "INSERT INTO users (firstname, lastname, email, language_id) VALUES (?, ?, ?, ?)",
            [firstname, lastname, email, language_id]
        );

        res.status(201).json({
            success : true,
            message : "User created successfully",
            data : {
                firstname,
                lastname,
                email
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
        const {firstname, lastname, email} = req.body;

        const [result] = await db.execute(
            "UPDATE users SET firstname = ?, lastname = ?, email = ? WHERE id = ?",
            [firstname, lastname,  email, userId]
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






