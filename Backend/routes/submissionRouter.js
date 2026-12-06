import express from "express";

import {
    submitAssignment,
    getAllSubmissions,
    getMySubmissions,
    getSubmissionsByAssignment,
    resubmitAssignment
} from "../controllers/submissionController.js";

import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Get all submissions
router.get(
    "/",
    getAllSubmissions
);

// Submit assignment
router.post(
    "/",
    upload.single("submission_file"),
    submitAssignment
);

// Get all submissions of a student
router.get(
    "/user/:userId",
    getMySubmissions
);

// Get submissions by assignment
router.get(
    "/assignment/:assignmentId",
    getSubmissionsByAssignment
);

// Resubmit assignment
router.put(
    "/:userId/:submissionId",
    upload.single("submission_file"),
    resubmitAssignment
);

router.put(
    "/:submissionId",
    upload.single("submission_file"),
    resubmitAssignment
);

export default router;
