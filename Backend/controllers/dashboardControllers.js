import pool from "../config/db.js";

export async function getDashboardStats(req, res) {
    try {
        const [[userCount]] = await pool.query("SELECT COUNT(*) as total_users FROM user");
        const [[courseCount]] = await pool.query("SELECT COUNT(*) as total_courses FROM courses");
        const [[batchCount]] = await pool.query("SELECT COUNT(*) as total_batches FROM batches");
        const [[assignmentCount]] = await pool.query("SELECT COUNT(*) as total_assignments FROM assignments");

        return res.status(200).json({
            users: userCount ? userCount.total_users : 0,
            courses: courseCount ? courseCount.total_courses : 0,
            batches: batchCount ? batchCount.total_batches : 0,
            assignments: assignmentCount ? assignmentCount.total_assignments : 0
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
}
