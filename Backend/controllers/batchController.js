import { sqlConnectionPool } from '../config/db.js';


// 1. Add Batch
export async function addBatch(req, res) {
    try {
        const { course_id, batch_name, start_date, end_date } = req.body;

        if (!course_id || !batch_name) {
            return res.status(400).json({
                message: 'Course ID and batch name are required'
            });
        }

        if (start_date && end_date && new Date(end_date) < new Date(start_date)) {
            return res.status(400).json({
                message: 'End date cannot be before start date'
            });
        }

        const sql = `INSERT INTO batches (course_id, batch_name, start_date, end_date) VALUES (?, ?, ?, ?) `;

        const [result] = await sqlConnectionPool.execute(sql, [ course_id, batch_name, start_date || null, end_date || null]);

        res.status(201).json({
            message: 'Batch added successfully',
            batch_id: result.insertId
        });

    } catch (error) {
        console.error(error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'This batch name already exists for this course'
            });
        }

        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({
                message: 'Invalid course ID'
            });
        }

        res.status(500).json({
            message: 'Failed to add batch'
        });
    }
}


// 2. Get All Batches
export async function getAllBatches(req, res) {
    try {
        const sql = ` SELECT b.batch_id, b.batch_name, b.course_id, c.course_name, b.start_date,b.end_date,b.created_at
            FROM batches b
            JOIN courses c
                ON b.course_id = c.course_id
            ORDER BY b.batch_id
        `;
        const [result] = await sqlConnectionPool.execute(sql);

        res.status(200).json(result);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to fetch batches'
        });
    }
}


// 3. Get Batch By ID
export async function getBatchById(req, res) {
    try {
        const { id } = req.params;

        const sql = ` SELECT b.batch_id, b.batch_name, b.course_id, c.course_name, b.start_date, b.end_date
            FROM batches b
            JOIN courses c
                ON b.course_id = c.course_id
            WHERE b.batch_id = ?
        `;

        const [result] = await sqlConnectionPool.execute(sql, [id]);

        if (result.length === 0) {
            return res.status(404).json({
                message: 'Batch not found'
            });
        }

        res.status(200).json(result[0]);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to fetch batch'
        });
    }
}


// 4. Get Batches By Course ID
export async function getBatchesByCourse(req, res) {
    try {
        const { courseId } = req.params;

        const sql = ` SELECT * FROM batches WHERE course_id = ? ORDER BY batch_id `;

        const [result] = await sqlConnectionPool.execute(sql, [courseId]);

        res.status(200).json(result);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to fetch course batches'
        });
    }
}


// 5. Update Batch
export async function updateBatch(req, res) {
    try {
        const { id } = req.params;

        const { course_id, batch_name, start_date, end_date } = req.body;

        if (!course_id || !batch_name) {
            return res.status(400).json({
                message: 'Course ID and batch name are required'
            });
        }

        if (start_date && end_date &&
            new Date(end_date) < new Date(start_date)) {
            return res.status(400).json({
                message: 'End date cannot be before start date'
            });
        }

        const sql = ` UPDATE batches SET course_id = ?, batch_name = ?, start_date = ?, end_date = ? WHERE batch_id = ?`;

        const [result] = await sqlConnectionPool.execute(sql, [ course_id,batch_name,start_date || null,end_date || null,id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Batch not found or no changes made'
            });
        }

        res.status(200).json({
            message: 'Batch updated successfully'
        });

    } catch (error) {
        console.error(error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'This batch name already exists for this course'
            });
        }

        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({
                message: 'Invalid course ID'
            });
        }

        res.status(500).json({
            message: 'Failed to update batch'
        });
    }
}


// 6. Delete Batch
export async function deleteBatch(req, res) {
    try {
        const { id } = req.params;

        const sql = `DELETE FROM batches WHERE batch_id = ?`;

        const [result] = await sqlConnectionPool.execute(sql, [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Batch not found'
            });
        }

        res.status(200).json({
            message: 'Batch deleted successfully'
        });

    } catch (error) {
        console.error(error);

        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                message: 'Cannot delete this batch because students or schedules or lecture links are associated with it'
            });
        }

        res.status(500).json({
            message: 'Failed to delete batch'
        });
    }
}