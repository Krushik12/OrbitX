import db from "../config/db.js";

// 1. Get student profile
export const getProfile = async (req, res) => {
    try {
        const userId = Number(req.params.userId || req.query.user_id);

        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        const [profiles] = await db.query(
            "SELECT * FROM student_profiles WHERE user_id = ?",
            [userId]
        );

        if (profiles.length === 0) {
            return res.status(404).json({
                message: "Profile not found"
            });
        }

        return res.status(200).json({
            message: "Profile fetched successfully",
            profile: profiles[0]
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Failed to fetch profile"
        });
    }
};


// 2. Create student profile
export const createProfile = async (req, res) => {
    try {
        const userId = Number(req.params.userId || req.body.user_id);

        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        const {
            mobile_number,
            date_of_birth,
            address,
            github_url,
            linkedin_url
        } = req.body;

        const profilePhoto = req.file
            ? req.file.filename
            : null;

        // Check whether profile already exists
        const [existingProfile] = await db.query(
            "SELECT profile_id FROM student_profiles WHERE user_id = ?",
            [userId]
        );

        if (existingProfile.length > 0) {
            return res.status(409).json({
                message: "Profile already exists"
            });
        }

        // Insert profile
        const [result] = await db.query(
            `INSERT INTO student_profiles
            (user_id, mobile_number, date_of_birth, address,
             profile_photo, github_url, linkedin_url)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                userId,
                mobile_number || null,
                date_of_birth || null,
                address || null,
                profilePhoto,
                github_url || null,
                linkedin_url || null
            ]
        );

        return res.status(201).json({
            message: "Profile created successfully",
            profile_id: result.insertId
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Failed to create profile"
        });
    }
};


// 3. Update student profile
export const updateProfile = async (req, res) => {
    try {
        const userId = Number(req.params.userId || req.body.user_id);

        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        const fields = [
            "mobile_number",
            "date_of_birth",
            "address",
            "github_url",
            "linkedin_url"
        ];

        const updates = [];
        const values = [];

        fields.forEach(field => {
            if (req.body[field] !== undefined) {
                updates.push(`${field} = ?`);
                values.push(
                    req.body[field] === ""
                        ? null
                        : req.body[field]
                );
            }
        });

        if (req.file) {
            updates.push("profile_photo = ?");
            values.push(req.file.filename);
        }

        if (updates.length === 0) {
            return res.status(400).json({
                message: "No profile information provided"
            });
        }

        values.push(userId);

        const [result] = await db.query(
            `UPDATE student_profiles
             SET ${updates.join(", ")}
             WHERE user_id = ?`,
            values
        );

        // Check profile existence even if values were unchanged
        if (result.affectedRows === 0) {
            const [profiles] = await db.query(
                "SELECT profile_id FROM student_profiles WHERE user_id = ?",
                [userId]
            );

            if (profiles.length === 0) {
                return res.status(404).json({
                    message: "Profile not found"
                });
            }
        }

        return res.status(200).json({
            message: "Profile updated successfully"
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Failed to update profile"
        });
    }
};
