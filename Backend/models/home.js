import pool from "../config/db.js"

export async function createLearningLink(module_id, title, url) {
    const [result] = await pool.execute(
        `INSERT INTO learning_links (module_id, title, url)
         VALUES (?, ?, ?)`,
        [module_id, title, url]
    );

    return result;
}

export async function getAllLearningLinks() {
    const [rows] = await pool.execute(
        "SELECT * FROM learning_links ORDER BY created_at DESC"
    );

    return rows;
}

export async function getLearningLinksByModule(module_id) {
    const [rows] = await pool.execute(
        "SELECT * FROM learning_links WHERE module_id = ?",
        [module_id]
    );

    return rows;
}

export async function updateLearningLink(link_id, module_id, title, url) {
    const [result] = await pool.execute(
        `UPDATE learning_links
         SET module_id = ?, title = ?, url = ?
         WHERE link_id = ?`,
        [module_id, title, url, link_id]
    );

    return result;
}

export async function deleteLearningLink(link_id) {
    const [result] = await pool.execute(
        "DELETE FROM learning_links WHERE link_id = ?",
        [link_id]
    );

    return result;
}