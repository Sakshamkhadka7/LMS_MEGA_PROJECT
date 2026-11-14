import express from "express";
import userMiddleware from "../middleware/authMiddleware.js";
import { createReview, getAllReview, getReviewByCourse } from "../controllers/reviewController.js";
import uploadCloudinary from "../middleware/uploadMiddleware.js";



const reviewRouter=express.Router();

reviewRouter.post("/createReview",userMiddleware,uploadCloudinary.image.single("photo"),createReview);
reviewRouter.get("/getReviewByCourse/:courseId",getReviewByCourse);
reviewRouter.get("/getAllReview",getAllReview);

export default reviewRouter;
