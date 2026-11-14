import express from "express";
import userMiddleware from "../middleware/authMiddleware.js";
import { createResources, deleteResources, getResourcesByCourse } from "../controllers/resourcesController.js";
import uploadCloudinary from "../middleware/uploadMiddleware.js";



const resourcesRouter=express.Router();

resourcesRouter.post("/createResource",userMiddleware,uploadCloudinary.resource.single("fileUrl"),createResources);
resourcesRouter.get("/getResources/:courseId",userMiddleware,getResourcesByCourse);
resourcesRouter.delete("/deleteResources/:resourcesId",userMiddleware,deleteResources);

export default resourcesRouter;
