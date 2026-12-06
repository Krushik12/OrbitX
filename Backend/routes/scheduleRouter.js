
import express from "express";

import {
    getAllSchedules,
    getScheduleById,
    uploadSchedule,
    deleteSchedule
} from "../controllers/scheduleController.js";

import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Get all schedules
router.get("/", getAllSchedules);

// Get schedule by ID
router.get("/:id", getScheduleById);

// Upload schedule image
router.post(
    "/",
    upload.single("schedule_image"),
    uploadSchedule
);

// Delete schedule
router.delete("/:id", deleteSchedule);

export default router;
