import express from 'express';

import { addBatch, getAllBatches, getBatchById, getBatchesByCourse, updateBatch, deleteBatch } from '../controllers/batchController.js';

const batchRouter = express.Router();

batchRouter.post('/', addBatch);

batchRouter.get('/', getAllBatches);

batchRouter.get('/course/:courseId', getBatchesByCourse);

batchRouter.get('/:id', getBatchById);

batchRouter.put('/:id', updateBatch);

batchRouter.delete('/:id', deleteBatch);

export default batchRouter;