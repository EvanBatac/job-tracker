import express from "express";
import {
  createApplication,
  getApplications,
  updateApplication,
  deleteApplication,
  updateStatus,
} from "../controllers/applicationController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/", createApplication);
router.get("/", getApplications);
router.put("/:id", updateApplication);
router.patch("/:id/status", updateStatus);
router.delete("/:id", deleteApplication);

export default router;
