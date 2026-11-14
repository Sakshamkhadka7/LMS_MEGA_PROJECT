import express from "express";
import userMiddleware from "../middleware/authMiddleware.js";
import {
  bookDemo,
  getAllDemo,
  getAvailableSlot,
} from "../controllers/demoController.js";
import rateLimit from "../middleware/rateLimit.js";

const DemoRouter = express.Router();

DemoRouter.post("/bookDemo", userMiddleware, rateLimit({ windowMs: 60 * 60 * 1000, max: 5, message: "Too many demo booking requests. Please try again later." }), bookDemo);
DemoRouter.get("/getAvailableSLot/:id", userMiddleware, getAvailableSlot);
DemoRouter.get("/getAllDemo", userMiddleware, getAllDemo);

export default DemoRouter;
