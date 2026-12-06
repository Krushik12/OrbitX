import express from "express";

import {
    getProfile,
    createProfile,
    updateProfile
} from "../controllers/studentProfileController.js";

import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/:userId", getProfile);

router.post(
    "/",
    upload.single("profile_photo"),
    createProfile
);

router.post(
    "/:userId",
    upload.single("profile_photo"),
    createProfile
);

router.put(
    "/",
    upload.single("profile_photo"),
    updateProfile
);

router.put(
    "/:userId",
    upload.single("profile_photo"),
    updateProfile
);

export default router;
