
import { sqlConnectionPool } from '../config/db.js';

// 1. Add Resource
export async function addResource(request, response) {
    try {
        const { module_id,title, description,resource_type,resource_url,uploaded_by} = request.body;

        if (!module_id || !title || !resource_type || !resource_url || !uploaded_by) {
            return response.status(400).send({
                message: "Required fields are missing"
            });
        }

        const allowedTypes = ['PDF', 'VIDEO', 'NOTES', 'OTHER'];

        if (!allowedTypes.includes(resource_type)) {
            return response.status(400).send({
                message: "Invalid resource type"
            });
        }

        const sql = `
            INSERT INTO resources (module_id, title, description, resource_type, resource_url, uploaded_by) VALUES (?, ?, ?, ?, ?, ?)
        `;

        const [result] = await sqlConnectionPool.execute(sql, [ module_id, title, description || null, resource_type, resource_url, uploaded_by]);

        response.status(201).send({
            message: "Resource added successfully",
            resource_id: result.insertId
        });

    } catch (error) {
        console.error(error);
        response.status(500).send({
            message: "Error adding resource"
        });
    }
}


// 2. Get All Resources
export async function getAllResources(request, response) {
    try {
        const sql = `
            SELECT r.*, m.module_name,c.course_name,u.username AS uploaded_by_name
            FROM resources r
            JOIN modules m ON r.module_id = m.module_id
            JOIN courses c ON m.course_id = c.course_id
            JOIN user u ON r.uploaded_by = u.id
            ORDER BY r.uploaded_at DESC
        `;

        const [result] = await sqlConnectionPool.execute(sql);

        response.status(200).send(result);

    } catch (error) {
        console.error(error);
        response.status(500).send({
            message: "Error fetching resources"
        });
    }
}


// 3. Get Resource By ID
export async function getResourceById(request, response) {
    try {
        const { id } = request.params;

        const sql = `
            SELECT * FROM resources WHERE resource_id = ?
        `;

        const [result] = await sqlConnectionPool.execute(sql, [id]);

        if (result.length === 0) {
            return response.status(404).send({
                message: "Resource not found"
            });
        }

        response.status(200).send(result[0]);

    } catch (error) {
        console.error(error);
        response.status(500).send({
            message: "Error fetching resource"
        });
    }
}


// 4. Get Resources By Module
export async function getResourcesByModule(request, response) {
    try {
        const { moduleId } = request.params;

        const sql = `
            SELECT * FROM resources WHERE module_id = ? ORDER BY uploaded_at DESC
        `;

        const [result] = await sqlConnectionPool.execute(sql, [moduleId]);

        response.status(200).send(result);

    } catch (error) {
        console.error(error);
        response.status(500).send({
            message: "Error fetching module resources"
        });
    }
}


// 5. Update Resource
export async function updateResource(request, response) {
    try {
        const { id } = request.params;

        const { module_id, title, description, resource_type,resource_url} = request.body;

        const allowedTypes = ['PDF', 'VIDEO', 'NOTES', 'OTHER'];

        if (!module_id || !title || !resource_type || !resource_url) {
            return response.status(400).send({
                message: "Required fields are missing"
            });
        }

        if (!allowedTypes.includes(resource_type)) {
            return response.status(400).send({
                message: "Invalid resource type"
            });
        }

        const sql = `
            UPDATE resources
            SET module_id = ?,title = ?,description = ?, resource_type = ?, resource_url = ?
            WHERE resource_id = ?
        `;

        const [result] = await sqlConnectionPool.execute(sql, [ module_id, title,description || null,resource_type,resource_url,id]);

        if (result.affectedRows === 0) {
            return response.status(404).send({
                message: "Resource not found"
            });
        }

        response.status(200).send({
            message: "Resource updated successfully"
        });

    } catch (error) {
        console.error(error);
        response.status(500).send({
            message: "Error updating resource"
        });
    }
}


// 6. Delete Resource
export async function deleteResource(request, response) {
    try {
        const { id } = request.params;

        const sql = ` DELETE FROM resources WHERE resource_id = ?
        `;

        const [result] = await sqlConnectionPool.execute(sql, [id]);

        if (result.affectedRows === 0) {
            return response.status(404).send({
                message: "Resource not found"
            });
        }

        response.status(200).send({
            message: "Resource deleted successfully"
        });

    } catch (error) {
        console.error(error);
        response.status(500).send({
            message: "Error deleting resource"
        });
    }
}
