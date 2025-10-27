import { Router } from "express";
import { createPost, deletePost, editPost, getAllPosts, getPostById } from "../controllers/post.controller.js";

const postRouter = Router();

postRouter.get("/", getAllPosts);
postRouter.get("/:id", getPostById);
postRouter.post("/", createPost);
postRouter.put("/:id", editPost);
postRouter.delete("/:id", deletePost);


export default postRouter;