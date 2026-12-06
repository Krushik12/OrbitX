
import { Router } from 'express';

import { addResource, getAllResources, getResourceById, getResourcesByModule, updateResource, deleteResource } from '../controllers/resourceController.js';

const resourceRouter = Router();

resourceRouter.post('/', addResource);
resourceRouter.get('/', getAllResources);
resourceRouter.get('/:id', getResourceById);
resourceRouter.get('/module/:moduleId', getResourcesByModule);
resourceRouter.put('/:id', updateResource);
resourceRouter.delete('/:id', deleteResource);

export default resourceRouter;
