import { getDB } from "../config/database.js";

export const getAllComments = async (req, res) => {
    try {
        const db = getDB();
        
        // Récupérer les query parameters pour les filtres et le tri
        const {
            post_id,
            user_id,
            username,
            post_type,
            sort_by = 'created_at',
            sort_order = 'DESC'
        } = req.query;

        // Build query
        let query = `
            SELECT 
                c.*,
                u.username,
                p.post_content as post_content_preview,
                p.post_type
            FROM comments c
            INNER JOIN users u ON c.user_id = u.id
            INNER JOIN posts p ON c.post_id = p.id
            WHERE 1=1
        `;
        const queryParams = [];

        // Filter by post_id
        if (post_id) {
            query += ' AND c.post_id = ?';
            queryParams.push(parseInt(post_id));
        }

        // Filter by user_id
        if (user_id) {
            query += ' AND c.user_id = ?';
            queryParams.push(parseInt(user_id));
        }

        // Filter by username
        if (username) {
            query += ' AND u.username LIKE ?';
            queryParams.push(`%${username}%`);
        }

        // Filter by post type
        if (post_type) {
            query += ' AND p.post_type = ?';
            queryParams.push(post_type);
        }

        // Validation et application sorting
        const validSortFields = ['created_at', 'updated_at', 'like_count', 'id'];
        const validSortOrders = ['ASC', 'DESC'];
        
        const sortField = validSortFields.includes(sort_by) ? sort_by : 'created_at';
        const order = validSortOrders.includes(sort_order.toUpperCase()) ? sort_order.toUpperCase() : 'DESC';
        
        query += ` ORDER BY c.${sortField} ${order}`;


        const [rows] = await db.execute(query, queryParams);

        res.status(200).json({
            success: true,
            message: "Comments retrieved successfully",
            data: rows,
            filters: {
                post_id: post_id || null,
                user_id: user_id || null,
                username: username || null,
                post_type: post_type || null,
                sort_by: sortField,
                sort_order: order
            }
        });

    } catch (error) {
        console.log("Error during fetching comments:", error.message);
        res.status(500).json({
            success: false,
            message: "Error fetching comments",
            error: error.message
        });
    }
}

export const getCommentById = async (req, res) => {
    try {
        const db = getDB();
        const { id } = req.params;

        if (!id || isNaN(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid comment ID"
            });
        }

        const [rows] = await db.execute(
            `SELECT 
                c.*,
                u.username,
                p.post_content as post_content_preview
             FROM comments c
             INNER JOIN users u ON c.user_id = u.id
             INNER JOIN posts p ON c.post_id = p.id
             WHERE c.id = ?`,
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Comment not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Comment retrieved successfully",
            data: rows[0]
        });
        
    } catch (error) {
        console.log("Error fetching comment by ID:", error.message);
        res.status(500).json({
            success: false,
            message: "Error fetching comment",
            error: error.message
        });
    }
}

export const getCommentsByPost = async (req, res) => {
    try {
        const db = getDB();
        const { postId } = req.params;

        if (!postId || isNaN(postId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid post ID"
            });
        }

        const [postExists] = await db.execute(
            'SELECT id FROM posts WHERE id = ?',
            [postId]
        );

        if (postExists.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        const [rows] = await db.execute(
            `SELECT 
                c.*,
                u.username
             FROM comments c
             INNER JOIN users u ON c.user_id = u.id
             WHERE c.post_id = ?
             ORDER BY c.created_at DESC`,
            [postId]
        );

        res.status(200).json({
            success: true,
            message: "Comments retrieved successfully",
            data: rows
        });

    } catch (error) {
        console.log("Error fetching comments by post:", error.message);
        res.status(500).json({
            success: false,
            message: "Error fetching comments",
            error: error.message
        });
    }
}

export const createComment = async (req, res) => {
    try {
        const db = getDB();
        const { comment_content, post_id, user_id } = req.body;

        // Validation
        if (!comment_content || !post_id || !user_id) {
            return res.status(400).json({
                success: false,
                message: "Comment content, post ID and user ID are required"
            });
        }

        if (comment_content.length > 255) {
            return res.status(400).json({
                success: false,
                message: "Comment content must be 255 characters or less"
            });
        }

        // Vérifier si le post existe
        const [postExists] = await db.execute(
            'SELECT id FROM posts WHERE id = ?',
            [post_id]
        );

        if (postExists.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        // Vérifier si l'utilisateur existe
        const [userExists] = await db.execute(
            'SELECT id FROM users WHERE id = ?',
            [user_id]
        );

        if (userExists.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Create comment
        const [result] = await db.execute(
            'INSERT INTO comments (comment_content, post_id, user_id) VALUES (?, ?, ?)',
            [comment_content, post_id, user_id]
        );

        // get new comment
        const [newComment] = await db.execute(
            `SELECT 
                c.*,
                u.username
             FROM comments c
             INNER JOIN users u ON c.user_id = u.id
             WHERE c.id = ?`,
            [result.insertId]
        );

        res.status(201).json({
            success: true,
            message: "Comment created successfully",
            data: newComment[0]
        });
        
    } catch (error) {
        console.log("Error creating comment:", error.message);
        res.status(500).json({
            success: false,
            message: "Error creating comment",
            error: error.message
        });
    }
}

export const updateComment = async (req, res) => {
    try {
        const db = getDB();
        const { id } = req.params;
        const { comment_content } = req.body;

        if (!id || isNaN(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid comment ID"
            });
        }

        if (!comment_content) {
            return res.status(400).json({
                success: false,
                message: "Comment content is required"
            });
        }

        if (comment_content.length > 255) {
            return res.status(400).json({
                success: false,
                message: "Comment content must be 255 characters or less"
            });
        }

        // check if comment exist
        const [commentExists] = await db.execute(
            'SELECT * FROM comments WHERE id = ?',
            [id]
        );

        if (commentExists.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Comment not found"
            });
        }

        // update comment
        const [result] = await db.execute(
            'UPDATE comments SET comment_content = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [comment_content, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Comment not found or no changes made"
            });
        }

        // get updated comment
        const [updatedComment] = await db.execute(
            `SELECT 
                c.*,
                u.username,
                u.profile_picture_url
             FROM comments c
             INNER JOIN users u ON c.user_id = u.id
             WHERE c.id = ?`,
            [id]
        );

        res.status(200).json({
            success: true,
            message: "Comment updated successfully",
            data: updatedComment[0]
        });
    } catch (error) {
        console.log("Error updating comment:", error.message);
        res.status(500).json({
            success: false,
            message: "Error updating comment",
            error: error.message
        });
    }
}


export const deleteComment = async (req, res) => {
    try {
        const db = getDB();
        const { id } = req.params;

        if (!id || isNaN(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid comment ID"
            });
        }

        // Check comment exist
        const [commentExists] = await db.execute(
            'SELECT id FROM comments WHERE id = ?',
            [id]
        );

        if (commentExists.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Comment not found"
            });
        }

        // delete comment
        const [result] = await db.execute(
            'DELETE FROM comments WHERE id = ?',
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Comment not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Comment deleted successfully",
            data: null
        });
    } catch (error) {
        console.log("Error deleting comment:", error.message);
        res.status(500).json({
            success: false,
            message: "Error deleting comment",
            error: error.message
        });
    }
}