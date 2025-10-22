import { Router } from "express";
import { createUser, deleteUser, getAllUsers, getUserById, getUsersByEmail, getUsersByName, updateUser } from "../controllers/user.controller.js";

const userRouter = Router();

userRouter.get("/", getAllUsers);

userRouter.get("/:id", getUserById);

userRouter.get("/search/by-name", getUsersByName);

userRouter.get("/search/by-email", getUsersByEmail);

userRouter.post("/", createUser);

userRouter.put("/:id", updateUser);

userRouter.delete("/:id", deleteUser);

export default userRouter;