import express from "express";
import userMiddleware from "../middleware/authMiddleware.js";
import { createBlog, deleteBlog, getBlog, updateBlog } from "../controllers/blogController.js";
import uploadCloudinary from "../middleware/uploadMiddleware.js";




const blogRouter=express.Router();

blogRouter.post("/createBlog",userMiddleware,uploadCloudinary.image.single("image"),createBlog);
blogRouter.put("/updateBlog/:blogId",userMiddleware,uploadCloudinary.image.single("image"),updateBlog);
blogRouter.delete("/deleteBlog/:blogId",userMiddleware,deleteBlog);
blogRouter.get("/getBlog",getBlog);

export default blogRouter;
