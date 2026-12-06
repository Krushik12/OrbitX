
import express from "express";

import { addLearningLink,fetchAllLearningLinks,fetchLearningLinksByModule,editLearningLink,removeLearningLink } from "../controllers/homeController.js";

const router = express.Router();

router.post("/", addLearningLink);

router.get("/", fetchAllLearningLinks);

router.get("/module/:module_id", fetchLearningLinksByModule);

router.put("/:link_id", editLearningLink);

router.delete("/:link_id", removeLearningLink);

export default router;