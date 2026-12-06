import pool from "../config/db.js";

export async function createUser(username, password, user_type) {
    try {
        let query = "select * from user where username = ?";
        const [field] = await pool.execute(query, [username]);
        if (field.length > 0) {
            throw new Error("User already exists");
        } else {
            const [rows] = await pool.execute(
                `insert into user(username, password, user_type) values(?, ?, ?)`,
                [username, password, user_type]
            );
            return rows;
        }
    } catch (error) {
        console.log(error);
        throw error;
    }
}

export async function getUserByUsername(username) {
    let query = "select * from user where username = ?";
    const [rows] = await pool.execute(query, [username]);
    return rows[0];
}
