import pool from '../config/db.js';

let columnsCache = null;

async function getStudentBatchColumns() {
    if (columnsCache) return columnsCache;

    try {
        const [rows] = await pool.query('SHOW COLUMNS FROM student_batches');
        const cols = rows.map((r) => r.Field);
        const pk = cols.includes('student_batch_id')
            ? 'student_batch_id'
            : cols.includes('enrollment_id')
                ? 'enrollment_id'
                : 'id';
        const studentCol = cols.includes('student_id') ? 'student_id' : 'user_id';
        columnsCache = { cols, pk, studentCol };
    } catch {
        columnsCache = {
            cols: ['id', 'student_id', 'batch_id', 'created_at'],
            pk: 'id',
            studentCol: 'student_id'
        };
    }

    return columnsCache;
}

// 1. Enroll Student
export async function enrollStudent(req, res) {
    try {
        const studentId = Number(req.body.student_id || req.body.user_id);
        const batchId = Number(req.body.batch_id);

        if (!Number.isInteger(studentId) || studentId <= 0 || !Number.isInteger(batchId) || batchId <= 0) {
            return res.status(400).json({
                message: 'Valid student ID and batch ID are required'
            });
        }

        const { pk, studentCol } = await getStudentBatchColumns();

        // Check if student is already enrolled in this batch
        const [existing] = await pool.query(
            `SELECT ${pk} FROM student_batches WHERE ${studentCol} = ? AND batch_id = ?`,
            [studentId, batchId]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                message: 'Student is already enrolled in this batch'
            });
        }

        const [result] = await pool.query(
            `INSERT INTO student_batches (${studentCol}, batch_id) VALUES (?, ?)`,
            [studentId, batchId]
        );

        return res.status(201).json({
            message: 'Student enrolled successfully',
            enrollment_id: result.insertId
        });
    } catch (error) {
        console.error(error);

        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({
                message: 'Invalid student ID or batch ID'
            });
        }

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Student is already enrolled in this batch'
            });
        }

        return res.status(500).json({
            message: 'Failed to enroll student'
        });
    }
}

// 2. Get All Enrollments
export async function getAllEnrollments(req, res) {
    try {
        const { pk, studentCol } = await getStudentBatchColumns();

        const sql = `
            SELECT sb.*, b.batch_name, b.course_id, c.course_name
            FROM student_batches sb
            LEFT JOIN batches b ON sb.batch_id = b.batch_id
            LEFT JOIN courses c ON b.course_id = c.course_id
            ORDER BY sb.${pk} DESC
        `;

        const [rows] = await pool.query(sql);

        return res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'Failed to fetch enrollments'
        });
    }
}

// 3. Get Enrollment By ID
export async function getEnrollmentById(req, res) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Invalid enrollment ID'
            });
        }

        const { pk } = await getStudentBatchColumns();

        const sql = `
            SELECT sb.*, b.batch_name, b.course_id, c.course_name
            FROM student_batches sb
            LEFT JOIN batches b ON sb.batch_id = b.batch_id
            LEFT JOIN courses c ON b.course_id = c.course_id
            WHERE sb.${pk} = ?
        `;

        const [rows] = await pool.query(sql, [id]);

        if (rows.length === 0) {
            return res.status(404).json({
                message: 'Enrollment not found'
            });
        }

        return res.status(200).json(rows[0]);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'Failed to fetch enrollment'
        });
    }
}

// 4. Get Batches By Student
export async function getBatchesByStudent(req, res) {
    try {
        const studentId = Number(req.params.studentId);

        if (!Number.isInteger(studentId) || studentId <= 0) {
            return res.status(400).json({
                message: 'Invalid student ID'
            });
        }

        const { studentCol } = await getStudentBatchColumns();

        const sql = `
            SELECT sb.*, b.batch_name, b.course_id, b.start_date, b.end_date, c.course_name, c.course_code
            FROM student_batches sb
            JOIN batches b ON sb.batch_id = b.batch_id
            JOIN courses c ON b.course_id = c.course_id
            WHERE sb.${studentCol} = ?
            ORDER BY b.start_date DESC
        `;

        const [rows] = await pool.query(sql, [studentId]);

        return res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'Failed to fetch student batches'
        });
    }
}

// 5. Get Students By Batch
export async function getStudentsByBatch(req, res) {
    try {
        const batchId = Number(req.params.batchId);

        if (!Number.isInteger(batchId) || batchId <= 0) {
            return res.status(400).json({
                message: 'Invalid batch ID'
            });
        }

        const { studentCol } = await getStudentBatchColumns();

        const sql = `
            SELECT sb.*, u.username, u.user_type
            FROM student_batches sb
            LEFT JOIN user u ON sb.${studentCol} = u.id
            WHERE sb.batch_id = ?
        `;

        const [rows] = await pool.query(sql, [batchId]);

        return res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'Failed to fetch batch students'
        });
    }
}

// 6. Update Enrollment
export async function updateEnrollment(req, res) {
    try {
        const id = Number(req.params.id);
        const studentId = req.body.student_id || req.body.user_id ? Number(req.body.student_id || req.body.user_id) : null;
        const batchId = req.body.batch_id ? Number(req.body.batch_id) : null;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Invalid enrollment ID'
            });
        }

        if (!studentId && !batchId) {
            return res.status(400).json({
                message: 'At least student_id or batch_id must be provided to update'
            });
        }

        const { pk, studentCol } = await getStudentBatchColumns();

        const updates = [];
        const values = [];

        if (studentId) {
            updates.push(`${studentCol} = ?`);
            values.push(studentId);
        }

        if (batchId) {
            updates.push('batch_id = ?');
            values.push(batchId);
        }

        values.push(id);

        const sql = `UPDATE student_batches SET ${updates.join(', ')} WHERE ${pk} = ?`;

        const [result] = await pool.query(sql, values);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Enrollment not found'
            });
        }

        return res.status(200).json({
            message: 'Enrollment updated successfully'
        });
    } catch (error) {
        console.error(error);

        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({
                message: 'Invalid student ID or batch ID'
            });
        }

        return res.status(500).json({
            message: 'Failed to update enrollment'
        });
    }
}

// 7. Delete Enrollment
export async function deleteEnrollment(req, res) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Invalid enrollment ID'
            });
        }

        const { pk } = await getStudentBatchColumns();

        const [result] = await pool.query(`DELETE FROM student_batches WHERE ${pk} = ?`, [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Enrollment not found'
            });
        }

        return res.status(200).json({
            message: 'Enrollment deleted successfully'
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'Failed to delete enrollment'
        });
    }
}
