import express from "express";
import { createApplication, getApplications } from "../controllers/applicationController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/", createApplication);
router.get("/", getApplications)

export default router;
