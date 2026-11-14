import express from "express";
import {
  activateStudent,
  addInstructor,
  deleteStudent,
  getAllUsers,
  getInstructor,
  getMe,
  getStudent,
  login,
  logout,
  registerStudent,
} from "../controllers/studentController.js";
import userMiddleware from "../middleware/authMiddleware.js";
import { enrolledCourse } from "../controllers/courseController.js";
import uploadCloudinary from "../middleware/uploadMiddleware.js";
import rateLimit from "../middleware/rateLimit.js";

const studentRoute = express.Router();



const authRateLimit = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, message: "Too many authentication attempts. Please try again later." });
studentRoute.post("/register", authRateLimit, uploadCloudinary.image.single("avatar"), registerStudent);
studentRoute.post("/login", authRateLimit, login);
studentRoute.get("/logout", userMiddleware, logout);
studentRoute.get("/getMe", userMiddleware, getMe);
studentRoute.get("/getAllUsers",userMiddleware,getAllUsers);
studentRoute.get("/getStudents",userMiddleware,getStudent);
studentRoute.post("/enrolledCourse/:courseId",userMiddleware,enrolledCourse);
studentRoute.get("/getInstructor",getInstructor);
studentRoute.patch("/deleteUser/:id",userMiddleware,deleteStudent)
studentRoute.patch("/activate/:id",userMiddleware,activateStudent)
studentRoute.post("/addInstructor", userMiddleware, uploadCloudinary.image.single("avatar"), addInstructor);


export default studentRoute;
