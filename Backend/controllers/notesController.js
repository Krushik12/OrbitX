import pool from "../config/db.js";

// 1. Get all notes of a user
export const getAllNotes = async (req, res) => {
    try {
        const userId = Number(req.params.user_id);

        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        const [rows] = await pool.query(
            `SELECT * FROM notes
             WHERE user_id = ?
             ORDER BY note_id DESC`,
            [userId]
        );

        return res.status(200).json({
            message: "Notes fetched successfully",
            notes: rows
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Failed to fetch notes"
        });
    }
};


// 2. Get note by ID
export const getNoteById = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const userId = req.query.user_id ? Number(req.query.user_id) : null;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid note ID"
            });
        }

        let sql = "SELECT * FROM notes WHERE note_id = ?";
        const params = [id];

        if (userId && Number.isInteger(userId) && userId > 0) {
            sql += " AND user_id = ?";
            params.push(userId);
        }

        const [rows] = await pool.query(sql, params);

        if (rows.length === 0) {
            return res.status(404).json({
                message: "Note not found"
            });
        }

        return res.status(200).json({
            message: "Note fetched successfully",
            note: rows[0]
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Failed to fetch note"
        });
    }
};


// 3. Add new note
export const addNote = async (req, res) => {
    try {
        const { user_id, module_id, title, content } = req.body;

        const userId = Number(user_id);
        const moduleId = module_id ? Number(module_id) : null;

        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(400).json({
                message: "Valid user ID is required"
            });
        }

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: "Note title is required"
            });
        }

        if (
            moduleId !== null &&
            (!Number.isInteger(moduleId) || moduleId <= 0)
        ) {
            return res.status(400).json({
                message: "Invalid module ID"
            });
        }

        const [result] = await pool.query(
            `INSERT INTO notes
             (user_id, module_id, title, content)
             VALUES (?, ?, ?, ?)`,
            [userId, moduleId, title.trim(), content || null]
        );

        return res.status(201).json({
            message: "Note added successfully",
            note_id: result.insertId
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Failed to add note"
        });
    }
};


// 4. Update note
export const updateNote = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { user_id, module_id, title, content } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid note ID"
            });
        }

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: "Note title is required"
            });
        }

        const userId = user_id ? Number(user_id) : null;
        const moduleId = module_id ? Number(module_id) : null;

        if (
            moduleId !== null &&
            (!Number.isInteger(moduleId) || moduleId <= 0)
        ) {
            return res.status(400).json({
                message: "Invalid module ID"
            });
        }

        let sql = `UPDATE notes SET module_id = ?, title = ?, content = ? WHERE note_id = ?`;
        const params = [moduleId, title.trim(), content || null, id];

        if (userId && Number.isInteger(userId) && userId > 0) {
            sql += ` AND user_id = ?`;
            params.push(userId);
        }

        const [result] = await pool.query(sql, params);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Note not found"
            });
        }

        return res.status(200).json({
            message: "Note updated successfully"
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Failed to update note"
        });
    }
};


// 5. Delete note
export const deleteNote = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const rawUserId = req.body?.user_id || req.query?.user_id;
        const userId = rawUserId ? Number(rawUserId) : null;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid note ID"
            });
        }

        let sql = `DELETE FROM notes WHERE note_id = ?`;
        const params = [id];

        if (userId && Number.isInteger(userId) && userId > 0) {
            sql += ` AND user_id = ?`;
            params.push(userId);
        }

        const [result] = await pool.query(sql, params);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Note not found"
            });
        }

        return res.status(200).json({
            message: "Note deleted successfully"
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Failed to delete note"
        });
    }
};
