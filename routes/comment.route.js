import { Router } from "express";
import { createComment, deleteComment, getAllComments, getCommentById, getCommentsByPost, updateComment } from "../controllers/comment.controller.js";

const commentRouter = Router();

commentRouter.get("/", getAllComments)
commentRouter.get("/:id", getCommentById)
commentRouter.get("/post/:postId", getCommentsByPost)
commentRouter.post("/", createComment)
commentRouter.put("/:id", updateComment)
commentRouter.delete("/:id", deleteComment)



export default commentRouter;