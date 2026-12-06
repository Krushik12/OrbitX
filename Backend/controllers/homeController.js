
import { createLearningLink,getAllLearningLinks,getLearningLinksByModule,updateLearningLink,deleteLearningLink } from "../models/home.js";

export async function addLearningLink(req, res) {
    try {
        const { module_id, title, url } = req.body;

        if (!module_id || !title || !url) {
            return res.status(400).json({
                message: "Please provide module_id, title and url"
            });
        }

        const result = await createLearningLink(
            module_id, title, url
        );

        return res.status(201).json({
            message: "Learning link added successfully",
            link_id: result.insertId
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Error adding learning link"
        });
    }
}

export async function fetchAllLearningLinks(req, res) {
    try {
        const links = await getAllLearningLinks();

        return res.status(200).json(links);

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Error fetching learning links"
        });
    }
}

export async function fetchLearningLinksByModule(req, res) {
    try {
        const { module_id } = req.params;

        const links = await getLearningLinksByModule(module_id);

        return res.status(200).json(links);

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Error fetching module learning links"
        });
    }
}

export async function editLearningLink(req, res) {
    try {
        const { link_id } = req.params;
        const { module_id, title, url } = req.body;

        if (!module_id || !title || !url) {
            return res.status(400).json({
                message: "Please provide all required fields"
            });
        }

        const result = await updateLearningLink(
            link_id, module_id, title, url
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Learning link not found"
            });
        }

        return res.status(200).json({
            message: "Learning link updated successfully"
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Error updating learning link"
        });
    }
}

export async function removeLearningLink(req, res) {
    try {
        const { link_id } = req.params;

        const result = await deleteLearningLink(link_id);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Learning link not found"
            });
        }

        return res.status(200).json({
            message: "Learning link deleted successfully"
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Error deleting learning link"
        });
    }
}
