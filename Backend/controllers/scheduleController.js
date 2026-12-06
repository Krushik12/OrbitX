
import db from "../config/db.js";
import fs from "fs";
import path from "path";

// 1. Get all schedules
export const getAllSchedules = async (req, res) => {
    try {
        const { schedule_type, module_id } = req.query;

        let sql = "SELECT * FROM schedule_documents WHERE 1=1";
        const values = [];

        if (schedule_type) {
            if (!["SIX_MONTH", "MODULE"].includes(schedule_type)) {
                return res.status(400).json({
                    message: "Invalid schedule type"
                });
            }

            sql += " AND schedule_type = ?";
            values.push(schedule_type);
        }

        if (module_id) {
            const moduleId = Number(module_id);

            if (!Number.isInteger(moduleId) || moduleId <= 0) {
                return res.status(400).json({
                    message: "Invalid module ID"
                });
            }

            sql += " AND module_id = ?";
            values.push(moduleId);
        }

        sql += " ORDER BY uploaded_at DESC";

        const [schedules] = await db.query(sql, values);

        return res.status(200).json({
            message: "Schedules fetched successfully",
            schedules
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Failed to fetch schedules"
        });
    }
};


// 2. Get schedule by ID
export const getScheduleById = async (req, res) => {
    try {
        const scheduleId = Number(req.params.id);

        if (!Number.isInteger(scheduleId) || scheduleId <= 0) {
            return res.status(400).json({
                message: "Invalid schedule ID"
            });
        }

        const [schedules] = await db.query(
            "SELECT * FROM schedule_documents WHERE schedule_id = ?",
            [scheduleId]
        );

        if (schedules.length === 0) {
            return res.status(404).json({
                message: "Schedule not found"
            });
        }

        return res.status(200).json({
            message: "Schedule fetched successfully",
            schedule: schedules[0]
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Failed to fetch schedule"
        });
    }
};


// 3. Upload schedule
export const uploadSchedule = async (req, res) => {
    try {
        const { schedule_type, module_id, schedule_title } = req.body;

        if (!["SIX_MONTH", "MODULE"].includes(schedule_type)) {
            return res.status(400).json({
                message: "Schedule type must be SIX_MONTH or MODULE"
            });
        }

        if (!schedule_title || !schedule_title.trim()) {
            return res.status(400).json({
                message: "Schedule title is required"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                message: "Schedule image is required"
            });
        }

        if (!req.file.mimetype.startsWith("image/")) {
            fs.unlinkSync(req.file.path);

            return res.status(400).json({
                message: "Only image files are allowed for schedules"
            });
        }

        let moduleId = null;

        if (schedule_type === "MODULE") {
            moduleId = Number(module_id);

            if (!Number.isInteger(moduleId) || moduleId <= 0) {
                fs.unlinkSync(req.file.path);

                return res.status(400).json({
                    message: "Valid module ID is required"
                });
            }

            const [modules] = await db.query(
                "SELECT module_id FROM modules WHERE module_id = ?",
                [moduleId]
            );

            if (modules.length === 0) {
                fs.unlinkSync(req.file.path);

                return res.status(404).json({
                    message: "Module not found"
                });
            }
        }

        const [result] = await db.query(
            `INSERT INTO schedule_documents
            (schedule_type, module_id, schedule_title, image_path)
            VALUES (?, ?, ?, ?)`,
            [
                schedule_type,
                moduleId,
                schedule_title.trim(),
                req.file.filename
            ]
        );

        return res.status(201).json({
            message: "Schedule uploaded successfully",
            schedule_id: result.insertId
        });

    } catch (error) {
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        console.error(error);

        return res.status(500).json({
            message: "Failed to upload schedule"
        });
    }
};


// 4. Delete schedule
export const deleteSchedule = async (req, res) => {
    try {
        const scheduleId = Number(req.params.id);

        if (!Number.isInteger(scheduleId) || scheduleId <= 0) {
            return res.status(400).json({
                message: "Invalid schedule ID"
            });
        }

        const [schedules] = await db.query(
            "SELECT image_path FROM schedule_documents WHERE schedule_id = ?",
            [scheduleId]
        );

        if (schedules.length === 0) {
            return res.status(404).json({
                message: "Schedule not found"
            });
        }

        await db.query(
            "DELETE FROM schedule_documents WHERE schedule_id = ?",
            [scheduleId]
        );

        const filePath = path.join(
            process.cwd(),
            "uploads",
            schedules[0].image_path
        );

        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        return res.status(200).json({
            message: "Schedule deleted successfully"
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Failed to delete schedule"
        });
    }
};
