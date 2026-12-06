import db from "../config/db.js";
import fs from "fs";
import path from "path";

// 1. Submit assignment
export const submitAssignment = async (req, res) => {
    try {
        const assignmentId = Number(req.body.assignment_id);
        const userId = Number(req.body.user_id);

        if (
            !Number.isInteger(assignmentId) || assignmentId <= 0 ||
            !Number.isInteger(userId) || userId <= 0
        ) {
            return res.status(400).json({
                message: "Valid Assignment ID and User ID are required"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                message: "Assignment file is required"
            });
        }

        const [result] = await db.query(
            `INSERT INTO assignment_submissions
            (assignment_id, user_id, file_path, submission_status)
            VALUES (?, ?, ?, 'SUBMITTED')`,
            [
                assignmentId,
                userId,
                req.file.filename
            ]
        );

        return res.status(201).json({
            message: "Assignment submitted successfully",
            submission_id: result.insertId
        });

    } catch (error) {
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        console.error(error);

        return res.status(500).json({
            message: "Failed to submit assignment"
        });
    }
};

// 2. Get all submissions
export const getAllSubmissions = async (req, res) => {
    try {
        const [submissions] = await db.query(
            `SELECT s.*, a.title AS assignment_title, u.username
             FROM assignment_submissions s
             LEFT JOIN assignments a ON s.assignment_id = a.assignment_id
             LEFT JOIN user u ON s.user_id = u.id
             ORDER BY s.submitted_at DESC`
        );

        return res.status(200).json({
            message: "Submissions fetched successfully",
            submissions
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Failed to fetch submissions"
        });
    }
};

// 3. Get submissions of a student
export const getMySubmissions = async (req, res) => {
    try {
        const userId = Number(req.params.userId);

        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(400).json({
                message: "Invalid User ID"
            });
        }

        const [submissions] = await db.query(
            `SELECT * FROM assignment_submissions
             WHERE user_id = ?
             ORDER BY submitted_at DESC`,
            [userId]
        );

        return res.status(200).json({
            message: "Submissions fetched successfully",
            submissions
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Failed to fetch submissions"
        });
    }
};


// 4. Get submissions by assignment
export const getSubmissionsByAssignment = async (req, res) => {
    try {
        const assignmentId = Number(req.params.assignmentId);

        if (!Number.isInteger(assignmentId) || assignmentId <= 0) {
            return res.status(400).json({
                message: "Invalid Assignment ID"
            });
        }

        const [submissions] = await db.query(
            `SELECT * FROM assignment_submissions
             WHERE assignment_id = ?
             ORDER BY submitted_at DESC`,
            [assignmentId]
        );

        return res.status(200).json({
            message: "Assignment submissions fetched successfully",
            submissions
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Failed to fetch assignment submissions"
        });
    }
};


// 5. Resubmit assignment
export const resubmitAssignment = async (req, res) => {
    try {
        const submissionId = Number(req.params.submissionId);
        const userId = Number(req.params.userId || req.body.user_id);

        if (
            !Number.isInteger(submissionId) || submissionId <= 0 ||
            !Number.isInteger(userId) || userId <= 0
        ) {
            return res.status(400).json({
                message: "Invalid Submission ID or User ID"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                message: "Resubmission file is required"
            });
        }

        const [existing] = await db.query(
            `SELECT file_path FROM assignment_submissions
             WHERE submission_id = ? AND user_id = ?`,
            [submissionId, userId]
        );

        if (existing.length === 0) {
            fs.unlinkSync(req.file.path);

            return res.status(404).json({
                message: "Submission not found"
            });
        }

        const [result] = await db.query(
            `UPDATE assignment_submissions
             SET file_path = ?,
                 submission_status = 'RESUBMITTED',
                 submitted_at = CURRENT_TIMESTAMP
             WHERE submission_id = ? AND user_id = ?`,
            [req.file.filename, submissionId, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Submission not found"
            });
        }

        // Delete old uploaded file after successful update
        const oldFilePath = path.join(
            process.cwd(),
            "uploads",
            existing[0].file_path
        );

        if (fs.existsSync(oldFilePath)) {
            fs.unlinkSync(oldFilePath);
        }

        return res.status(200).json({
            message: "Assignment resubmitted successfully"
        });

    } catch (error) {
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        console.error(error);

        return res.status(500).json({
            message: "Failed to resubmit assignment"
        });
    }
};
