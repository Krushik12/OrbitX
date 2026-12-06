import { sqlConnectionPool } from '../config/db.js';


// 1. Add Module
export async function addModule(req, res) {
    try {
        const { course_id, module_name, module_order } = req.body;

        if (!course_id || !module_name) {
            return res.status(400).json({
                message: 'Course ID and module name are required'
            });
        }

        const sql = ` INSERT INTO modules (course_id, module_name, module_order) VALUES (?, ?, ?) `;

        const [result] = await sqlConnectionPool.execute(sql, [ course_id, module_name, module_order ?? null ]);

        res.status(201).json({
            message: 'Module added successfully',
            module_id: result.insertId
        });

    } catch (error) {
        console.error(error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'This module order already exists for this course'
            });
        }

        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({
                message: 'Invalid course ID'
            });
        }

        res.status(500).json({
            message: 'Failed to add module'
        });
    }
}


// 2. Get All Modules
export async function getAllModules(req, res) {
    try {
        const sql = `
            SELECT m.module_id, m.course_id,c.course_name,m.module_name,m.module_order
            FROM modules m
            JOIN courses c
                ON m.course_id = c.course_id
            ORDER BY m.course_id, m.module_order
        `;

        const [result] = await sqlConnectionPool.execute(sql);

        res.status(200).json(result);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to fetch modules'
        });
    }
}


// 3. Get Module By ID
export async function getModuleById(req, res) {
    try {
        const { id } = req.params;

        const sql = `
            SELECT m.module_id,m.course_id, c.course_name,  m.module_name,m.module_order
            FROM modules m
            JOIN courses c
                ON m.course_id = c.course_id
            WHERE m.module_id = ?
        `;

        const [result] = await sqlConnectionPool.execute(sql, [id]);

        if (result.length === 0) {
            return res.status(404).json({
                message: 'Module not found'
            });
        }

        res.status(200).json(result[0]);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to fetch module'
        });
    }
}


// 4. Get Modules By Course ID
export async function getModulesByCourse(req, res) {
    try {
        const { courseId } = req.params;

        const sql = ` SELECT * FROM modules WHERE course_id = ? ORDER BY module_order `;

        const [result] = await sqlConnectionPool.execute(sql, [courseId]);

        res.status(200).json(result);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to fetch course modules'
        });
    }
}


// 5. Update Module
export async function updateModule(req, res) {
    try {
        const { id } = req.params;

        const { course_id, module_name, module_order} = req.body;

        if (!course_id || !module_name) {
            return res.status(400).json({
                message: 'Course ID and module name are required'
            });
        }

        const sql = `
            UPDATE modules SET course_id = ?, module_name = ?, module_order = ? WHERE module_id = ?
        `;

        const [result] = await sqlConnectionPool.execute(sql, [ course_id, module_name, module_order ?? null, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Module not found or no changes made'
            });
        }

        res.status(200).json({
            message: 'Module updated successfully'
        });

    } catch (error) {
        console.error(error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'This module order already exists for this course'
            });
        }

        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({
                message: 'Invalid course ID'
            });
        }

        res.status(500).json({
            message: 'Failed to update module'
        });
    }
}


// 6. Delete Module
export async function deleteModule(req, res) {
    try {
        const { id } = req.params;

        const sql = `
            DELETE FROM modules WHERE module_id = ?
        `;

        const [result] = await sqlConnectionPool.execute(sql, [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Module not found'
            });
        }

        res.status(200).json({
            message: 'Module deleted successfully'
        });

    } catch (error) {
        console.error(error);

        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                message: 'Cannot delete this module because related records exist'
            });
        }

        res.status(500).json({
            message: 'Failed to delete module'
        });
    }
}