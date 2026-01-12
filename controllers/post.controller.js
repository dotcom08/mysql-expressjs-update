import { getDB } from "../config/database.js";

export const getAllPosts = async (req, res) => {
    try {
        const db = getDB();
        
        // initial query
        let query = 'SELECT * FROM posts WHERE 1=1';
        const params = [];
        
        // Filter by post type
        if (req.query.post_type) {
            const validTypes = ['text', 'image', 'video', 'poll', 'shared'];
            if (!validTypes.includes(req.query.post_type)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid post_type. Allowed: text, image, video, poll, shared"
                });
            }
            query += ' AND post_type = ?';
            params.push(req.query.post_type);
        }
        
        // Filter by user id
        if (req.query.user_id) {
            if (isNaN(req.query.user_id)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid user_id"
                });
            }
            query += ' AND user_id = ?';
            params.push(parseInt(req.query.user_id));
        }
        
        // Tri
        const allowedSortFields = ['id', 'created_at', 'updated_at', 'like_count', 'comment_count', 'view_count', 'share_count'];
        const sortBy = req.query.sort_by && allowedSortFields.includes(req.query.sort_by) 
            ? req.query.sort_by 
            : 'created_at';
        const order = req.query.order === 'asc' ? 'ASC' : 'DESC';
        
        query += ` ORDER BY ${sortBy} ${order}`;
        
        // 
        const [rows] = await db.execute(query, params);
        
        res.status(200).json({
            success: true,
            data: rows,
            count: rows.length
        });
        
    } catch (error) {
        console.log("Error during fetching data (posts)", error.message);
        res.status(500).json({
            success: false,
            message: "Error fetching posts",
            error: error.message
        });
    }
};


export const getPostById = async (req, res) => {

    try {

        const db = getDB();
        const postID = req.params.id;

        // id validation
        if(!postID || isNaN(postID)){
            return res.status(400).json({
                success : false,
                message : "Invalid post ID"
            })
        }

        const [rows] = await db.execute(
            "SELECT * FROM posts WHERE id = ?", [postID]
        );

        if(rows.length === 0){
            return res.status(404).json({
                success : false,
                message : "Post not found"
            })
        }

        res.status(200).json({
            success : true,
            data : rows[0]
        })

        
    } catch (error) {
        console.log("Error fetching post by ID:" , error.message);
        res.status(500).json({
            success : false,
            message : "Error fetching post by ID",
            error : error.message
        })
        
    }
};

export const createPost = async (req, res) => {
    try {
        const db = getDB();

        const {post_content,post_type = 'text', user_id} = req.body;

        if(!post_content || !user_id){
            return res.status(400).json({
                success : false,
                message : "Post content and user ID are required"
            });
        }

       const validPostTypes = ['text', 'image', 'video', 'poll', 'shared'];
        if (!validPostTypes.includes(post_type)) {
            return res.status(400).json({
                success: false,
                message: "Post type possible values: text, image, video, poll, shared"
            });
        }

        // check userID exist
        if (!user_id || isNaN(user_id) ||user_id < 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        const [rows] = await db.execute('SELECT * FROM users WHERE id = ?', [user_id]);

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const [result] = await db.execute(
            "INSERT INTO posts (post_content, post_type, user_id) VALUES (?, ?, ?)", [post_content, post_type, user_id]
        );

        res.status(201).json({
            success : true,
            message : "Post created succesfully",
            data : {
                post_id : result.insertId,
                post_content : post_content,
                post_type : post_type,
                user_id : user_id
            }
        })
        
    } catch (error) {
        console.log("Error creating post:" , error.message);
        res.status(500).json({
            success : false,
            message : "Error creating post",
            error : error.message
        })
        
    }
};

export const editPost = async (req, res) => {
    try {
        const db = getDB();
        const { post_content, post_type } = req.body;
        const postID = req.params.id;

        // post contentt and type field validation
        if (!post_content && !post_type) {
            return res.status(400).json({
                success: false,
                message: "At least one field (post_content or post_type) is required for update"
            });
        }

        // post ID validation
        if (!postID || isNaN(postID)) {
            return res.status(400).json({
                success: false,
                message: "Invalid post ID"
            });
        }
        const [existingPost] = await db.execute(
            'SELECT * FROM posts WHERE id = ?',
            [postID]
        );

        if (existingPost.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        const currentPost = existingPost[0];

        // post type validation
        if (post_type) {
            const validPostTypes = ['text', 'image', 'video', 'poll', 'shared'];
            if (!validPostTypes.includes(post_type)) {
                return res.status(400).json({
                    success: false,
                    message: "Post type possible values: text, image, video, poll, shared"
                });
            }
        }


        const updateFields = [];
        const updateValues = [];

        if (post_content) {
            updateFields.push('post_content = ?');
            updateValues.push(post_content);
        }

        if (post_type) {
            updateFields.push('post_type = ?');
            updateValues.push(post_type);
        }

        updateFields.push('updated_at = CURRENT_TIMESTAMP');
        updateValues.push(postID);


        const [result] = await db.execute(
            `UPDATE posts SET ${updateFields.join(', ')} WHERE id = ?`,
            updateValues
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Post not found or no changes made"
            });
        }

        
        const [updatedPost] = await db.execute(
            'SELECT * FROM posts WHERE id = ?',
            [postID]
        );

        res.status(200).json({
            success: true,
            message: "Post updated successfully",
            data: {
                post: updatedPost[0]
            }
        });

    } catch (error) {
        console.log("Error updating post:", error.message);
        res.status(500).json({
            success: false,
            message: "Error updating post",
            error: error.message
        });
    }
};

export const deletePost = async (req, res) => {
    try {
        const db = getDB();
        const postId = req.params.id;

        const [result] = await db.execute(
            "DELETE FROM posts WHERE id = ?",
            [postId]
        );

        if(result.affectedRows === 0){
            return res.status(404).json({
                success : false,
                message : "Post not found"
            })
        }

        res.status(200).json({
            success : true,
            message : "Post deleted successfully"
            
        })
    } catch (error) {
        console.log("Error deleting post", error.message);
        res.status(500).json({
            success : false,
            message : "Error deleting post",
            error : error.message
        })
    }
};