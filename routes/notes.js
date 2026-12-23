
const express = require("express");
const router = express.Router();

const fetchUser = require("../middleware/fetchUser");
const Notes = require("../models/Notes");

const { body, validationResult } = require("express-validator");

// ROUTE 1: Get all notes of logged-in user
// GET: /api/notes/getAllnotes
router.get("/getAllnotes", fetchUser, async (req, res) => {
    try {
        const notes = await Notes.find({ user: req.user.id });
        res.json(notes);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            error: "Internal server error"
        });
    }
});


// ROUTE 2: Create a new note
// POST: /api/notes/create
router.post(
    "/create",
    fetchUser,
    [
        body("title", "Title must be at least 3 characters")
            .isLength({ min: 3 }),

        body("description", "Description must be at least 5 characters")
            .isLength({ min: 5 }),

        body("tag", "Tag must be at least 2 characters")
            .optional()
            .isLength({ min: 2 })
    ],
    async (req, res) => {
        try {
            const errors = validationResult(req);

            if (!errors.isEmpty()) {
                return res.status(400).json({
                    errors: errors.array()
                });
            }

            const { title, description, tag } = req.body;

            const note = new Notes({
                title,
                description,
                tag: tag || "General",
                user: req.user.id
            });

            const savedNote = await note.save();

            res.json(savedNote);

        } catch (error) {
            console.error(error.message);
            res.status(500).json({
                error: "Internal server error"
            });
        }
    }
);


// ROUTE 3: Update an existing note
// PUT: /api/notes/updatenote/:id
router.put(
    "/updatenote/:id",
    fetchUser,
    async (req, res) => {
        try {
            const { title, description, tag } = req.body;

            // Create a new object containing updated fields
            const newNote = {};

            if (title !== undefined) {
                if (typeof title !== "string" || title.trim().length < 3) {
                    return res.status(400).json({
                        error: "Title must be at least 3 characters"
                    });
                }
                newNote.title = title.trim();
            }

            if (description !== undefined) {
                if (typeof description !== "string" || description.trim().length < 5) {
                    return res.status(400).json({
                        error: "Description must be at least 5 characters"
                    });
                }
                newNote.description = description.trim();
            }

            if (tag !== undefined) {
                if (typeof tag !== "string" || tag.trim().length < 2) {
                    return res.status(400).json({
                        error: "Tag must be at least 2 characters"
                    });
                }
                newNote.tag = tag.trim();
            }

            if (Object.keys(newNote).length === 0) {
                return res.status(400).json({
                    error: "Please provide at least one field to update"
                });
            }

            // Find the note and verify ownership
            let note = await Notes.findById(req.params.id);

            if (!note) {
                return res.status(404).json({
                    error: "Note not found"
                });
            }

            if (note.user.toString() !== req.user.id) {
                return res.status(401).json({
                    error: "Not allowed"
                });
            }

            // Update note
            note = await Notes.findByIdAndUpdate(
                req.params.id,
                { $set: newNote },
                { new: true, runValidators: true }
            );

            res.json(note);

        } catch (error) {
            console.error(error.message);
            res.status(500).json({
                error: "Internal server error"
            });
        }
    }
);


// ROUTE 4: Delete an existing note
// DELETE: /api/notes/deletenote/:id
router.delete(
    "/deletenote/:id",
    fetchUser,
    async (req, res) => {
        try {
            // Find the note
            let note = await Notes.findById(req.params.id);

            if (!note) {
                return res.status(404).json({
                    error: "Note not found"
                });
            }

            // Verify note ownership
            if (note.user.toString() !== req.user.id) {
                return res.status(401).json({
                    error: "Not allowed"
                });
            }

            // Delete note
            await Notes.findByIdAndDelete(req.params.id);

            res.json({
                success: "Note has been deleted",
                note: note
            });

        } catch (error) {
            console.error(error.message);
            res.status(500).json({
                error: "Internal server error"
            });
        }
    }
);


module.exports = router;
