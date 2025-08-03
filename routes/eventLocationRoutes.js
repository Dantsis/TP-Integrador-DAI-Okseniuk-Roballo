import { Router } from 'express';
import * as ctrl from '../controllers/eventLocationController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
const r = Router();

r.use(authenticate);                    
r.get('/',        ctrl.list);
r.get('/:id',     ctrl.detail);
r.post('/',       ctrl.create);
r.put('/',        ctrl.update);
r.delete('/:id',  ctrl.remove);

export default r;
