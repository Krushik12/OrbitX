import { sqlConnectionPool } from '../config/db.js';


// 1. Add Course
export async function addCourse(req, res) {
    try {
        const { course_name, course_code } = req.body;

        if (!course_name || !course_code) {
            return res.status(400).json({
                message: 'Course name and course code are required'
            });
        }

        const sql = ` INSERT INTO courses (course_name, course_code) VALUES (?, ?) `;

        const [result] = await sqlConnectionPool.execute(sql, [ course_name,course_code]);

        res.status(201).json({
            message: 'Course added successfully',
            course_id: result.insertId
        });

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Course code already exists'
            });
        }

        res.status(500).json({
            message: 'Failed to add course'
        });
    }
}


// 2. Get All Courses
export async function getAllCourses(req, res) {
    try {
        const sql = 'SELECT * FROM courses ORDER BY course_id';

        const [result] = await sqlConnectionPool.execute(sql);

        res.status(200).json(result);

    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch courses'
        });
    }
}


// 3. Get Course By ID
export async function getCourseById(req, res) {
    try {
        const { id } = req.params;

        const sql = ` SELECT * FROM courses WHERE course_id = ? `;

        const [result] = await sqlConnectionPool.execute(sql, [id]);

        if (result.length === 0) {
            return res.status(404).json({
                message: 'Course not found'
            });
        }

        res.status(200).json(result[0]);

    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch course'
        });
    }
}


// 4. Update Course
export async function updateCourse(req, res) {
    try {
        const { id } = req.params;
        const { course_name, course_code } = req.body;

        if (!course_name || !course_code) {
            return res.status(400).json({
                message: 'Course name and course code are required'
            });
        }

        const sql = ` UPDATE courses SET course_name = ?, course_code = ? WHERE course_id = ?`;

        const [result] = await sqlConnectionPool.execute(sql, [ course_name, course_code, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Course not found'
            });
        }

        res.status(200).json({
            message: 'Course updated successfully'
        });

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Course code already exists'
            });
        }

        res.status(500).json({
            message: 'Failed to update course'
        });
    }
}


// 5. Delete Course
export async function deleteCourse(req, res) {
    try {
        const { id } = req.params;

        const sql = ` DELETE FROM courses WHERE course_id = ? `;

        const [result] = await sqlConnectionPool.execute(sql, [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Course not found'
            });
        }

        res.status(200).json({
            message: 'Course deleted successfully'
        });

    } catch (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                message: 'Cannot delete this course because it has related batches or modules'
            });
        }

        res.status(500).json({
            message: 'Failed to delete course'
        });
    }
}