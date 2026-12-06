import express from "express";
import cors from "cors";
import path from "path";

import authRoutes from "./routes/authRouters.js";
import homeRouter from "./routes/homeRouter.js";
import courseRouter from "./routes/courseRouter.js";
import batchRouter from "./routes/batchRouter.js";
import moduleRouter from "./routes/moduleRouter.js";
import studentBatchRouter from "./routes/studentBatchRouter.js";
import resourceRouter from "./routes/resourceRouter.js";
import assignmentRouter from "./routes/assignmentRouter.js";

import studentProfileRouter from "./routes/studentProfileRouter.js";
import submissionRouter from "./routes/submissionRouter.js";
import scheduleRouter from "./routes/scheduleRouter.js";
import notesRouter from "./routes/notesRouter.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.use("/api/auth", authRoutes);
app.use("/api/learning-links", homeRouter);

app.use("/courses", courseRouter);
app.use("/batches", batchRouter);
app.use("/modules", moduleRouter);
app.use("/student-batches", studentBatchRouter);
app.use("/resources", resourceRouter);
app.use("/assignments", assignmentRouter);

app.use("/student-profiles", studentProfileRouter);
app.use("/submissions", submissionRouter);
app.use("/schedules", scheduleRouter);
app.use("/notes", notesRouter);

app.get("/", (req, res) => {
    res.send("OrbitX Backend is running!");
});

// Global error handler
app.use((err, req, res, next) => {
    console.error(err);
    if (err.name === "MulterError" || err.message === "Unsupported file type") {
        return res.status(400).json({ message: err.message });
    }
    return res.status(500).json({ message: err.message || "Internal Server Error" });
});

export default app;
