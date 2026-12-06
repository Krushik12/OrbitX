import express from "express";

import {
    getAllNotes,
    getNoteById,
    addNote,
    updateNote,
    deleteNote
} from "../controllers/notesController.js";

const router = express.Router();

// Get all notes of a user
router.get("/user/:user_id", getAllNotes);

// Get note by ID
router.get("/:id", getNoteById);

// Add new note
router.post("/", addNote);

// Update note
router.put("/:id", updateNote);

// Delete note
router.delete("/:id", deleteNote);

export default router;