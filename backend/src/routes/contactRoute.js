import express from "express";
import { createContact, getContact } from "../controllers/contactController.js";
import userMiddleware from "../middleware/authMiddleware.js";
import rateLimit from "../middleware/rateLimit.js";

const contactRouter=express.Router();

contactRouter.post("/createContact",rateLimit({ windowMs: 60 * 60 * 1000, max: 5, message: "Too many contact submissions. Please try again later." }),createContact);
contactRouter.get("/getContact",userMiddleware,getContact);

export default contactRouter;
