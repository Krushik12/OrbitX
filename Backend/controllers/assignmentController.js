
import { sqlConnectionPool } from '../config/db.js';

 
export async function addAssignment(request, response) {
    try {
        const {module_id,title,assignment_file,due_date,created_by} = request.body;

        if (!module_id || !title || !created_by) {
            return response.status(400).send({ message: "Module ID, title and created_by are required"
            });
        }
        const sql = `INSERT INTO assignments(module_id, title, assignment_file, due_date, created_by) VALUES (?, ?, ?, ?, ?)`;

        const [result] = await sqlConnectionPool.execute(sql, [module_id,title,assignment_file || null,due_date || null,created_by]);

        response.status(201).send({
            message: "Assignment added successfully",assignment_id: result.insertId
        });

    } catch (error) {
        console.error(error);
        response.status(500).send({
            message: "Error adding assignment"
        });
    }
}

 
export async function getAllAssignments(request, response) {
    try {
        const sql = `
            SELECT a.*,m.module_name,c.course_name,u.username AS created_by_name
            FROM assignments a 
            JOIN modules m ON a.module_id = m.module_id
            JOIN courses c ON m.course_id = c.course_id
            JOIN user u ON a.created_by = u.id
            ORDER BY a.created_at DESC
        `;

        const [result] = await sqlConnectionPool.execute(sql);

        response.status(200).send(result);

    } catch (error) {
        console.error(error);
        response.status(500).send({
            message: "Error fetching assignments"
        });
    }
}

 
export async function getAssignmentById(request, response) {
    try {
        const { id } = request.params;

        const sql = ` SELECT * FROM assignments WHERE assignment_id = ?`;

        const [result] = await sqlConnectionPool.execute(sql, [id]);

        if (result.length === 0) {
            return response.status(404).send({
                message: "Assignment not found"
            });
        }

        response.status(200).send(result[0]);

    } catch (error) {
        console.error(error);
        response.status(500).send({
            message: "Error fetching assignment"
        });
    }
}

 
export async function getAssignmentsByModule(request, response) {
    try {
        const { moduleId } = request.params;

        const sql = ` SELECT * FROM assignments WHERE module_id = ? ORDER BY created_at DESC`;

        const [result] = await sqlConnectionPool.execute(sql, [moduleId]);

        response.status(200).send(result);

    } catch (error) {
        console.error(error);
        response.status(500).send({
            message: "Error fetching module assignments"
        });
    }
}


 
export async function updateAssignment(request, response) {
    try {
        const { id } = request.params;

        const { module_id, title, assignment_file, due_date } = request.body;

        if (!module_id || !title) {
            return response.status(400).send({
                message: "Module ID and title are required"
            });
        }

        const sql = `
            UPDATE assignments
            SET module_id = ?, title = ?,assignment_file = ?,due_date = ?
            WHERE assignment_id = ?
        `;

        const [result] = await sqlConnectionPool.execute(sql, [ module_id, title, assignment_file || null, due_date || null,id]);

        if (result.affectedRows === 0) {
            return response.status(404).send({
                message: "Assignment not found"
            });
        }

        response.status(200).send({
            message: "Assignment updated successfully"
        });

    } catch (error) {
        console.error(error);
        response.status(500).send({
            message: "Error updating assignment"
        });
    }
}


 
export async function deleteAssignment(request, response) {
    try {
        const { id } = request.params;

        const sql = ` DELETE FROM assignments WHERE assignment_id = ? `;

        const [result] = await sqlConnectionPool.execute(sql, [id]);

        if (result.affectedRows === 0) {
            return response.status(404).send({
                message: "Assignment not found"
            });
        }

        response.status(200).send({
            message: "Assignment deleted successfully"
        });

    } catch (error) {
        console.error(error);
        response.status(500).send({
            message: "Error deleting assignment"
        });
    }
}
